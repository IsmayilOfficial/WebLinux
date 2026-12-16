package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/weblinux/backend/internal/api"
	"github.com/weblinux/backend/internal/audit"
	"github.com/weblinux/backend/internal/auth"
	"github.com/weblinux/backend/internal/config"
	"github.com/weblinux/backend/internal/container"
	"github.com/weblinux/backend/internal/distro"
	"github.com/weblinux/backend/internal/filesystem"
	"github.com/weblinux/backend/internal/metrics"
	"github.com/weblinux/backend/internal/network"
	"github.com/weblinux/backend/internal/packages"
	"github.com/weblinux/backend/internal/process"
	"github.com/weblinux/backend/internal/service"
	"github.com/weblinux/backend/internal/snapshot"
	"github.com/weblinux/backend/internal/store"
	"github.com/weblinux/backend/internal/terminal"
)

func main() {
	cfg := config.LoadFromEnv()

	aud, err := audit.NewLogger(cfg.DataDir)
	if err != nil {
		log.Fatalf("audit init failed: %v", err)
	}
	defer aud.Close()

	st, err := store.Open(cfg.DataDir)
	if err != nil {
		log.Fatalf("store init failed: %v", err)
	}

	authMgr, err := auth.NewManager(cfg, st, aud)
	if err != nil {
		log.Fatalf("auth init failed: %v", err)
	}

	distroMgr := distro.NewManager()
	containerMgr := container.NewManager(cfg, st, distroMgr, aud)
	termMgr := terminal.NewManager(containerMgr)
	fsMgr := filesystem.NewManager(containerMgr)
	procMgr := process.NewManager(containerMgr)
	netMgr := network.NewManager(containerMgr)
	metricsMgr := metrics.NewManager(containerMgr, procMgr, netMgr)
	svcMgr := service.NewManager(containerMgr)
	pkgMgr := packages.NewManager(containerMgr, aud)

	snapMgr, err := snapshot.NewManager(cfg, st, containerMgr, aud)
	if err != nil {
		log.Fatalf("snapshot init failed: %v", err)
	}

	srv := api.NewServer(api.Dependencies{
		Config:     cfg,
		Store:      st,
		Auth:       authMgr,
		Audit:      aud,
		Distros:    distroMgr,
		Containers: containerMgr,
		Terminal:   termMgr,
		Filesystem: fsMgr,
		Processes:  procMgr,
		Metrics:    metricsMgr,
		Network:    netMgr,
		Services:   svcMgr,
		Packages:   pkgMgr,
		Snapshots:  snapMgr,
	})

	httpServer := &http.Server{
		Addr:              cfg.ListenAddr,
		Handler:           srv.Handler(),
		ReadHeaderTimeout: 10 * time.Second,
	}

	engine := containerMgr.GetEngineInfo()
	log.Printf("weblinux-agent listening on %s (engine=%s, available=%v, needsBootstrap=%v)",
		cfg.ListenAddr, engine.Name, engine.Available, authMgr.NeedsBootstrap())

	go func() {
		var listenErr error
		if cfg.TLSEnabled() {
			listenErr = httpServer.ListenAndServeTLS(cfg.TLSCertPath, cfg.TLSKeyPath)
		} else {
			listenErr = httpServer.ListenAndServe()
		}
		if listenErr != nil && !errors.Is(listenErr, http.ErrServerClosed) {
			log.Fatalf("server stopped unexpectedly: %v", listenErr)
		}
	}()

	stopChan := make(chan os.Signal, 1)
	signal.Notify(stopChan, os.Interrupt, syscall.SIGTERM)
	<-stopChan

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	log.Println("weblinux-agent shutting down cleanly...")
	_ = httpServer.Shutdown(ctx)
}
