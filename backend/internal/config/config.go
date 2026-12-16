package config

import (
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

// Config holds validated runtime settings for weblinux-agent.
type Config struct {
	ListenAddr       string
	DataDir          string
	ContainerEngine  string
	ContainerNetwork string
	BootstrapToken   string
	AdminPassword    string
	JWTSecret        string
	TokenTTL         time.Duration
	AllowedOrigins   []string
	TLSCertPath      string
	TLSKeyPath       string
	MaxContainers    int
	DefaultMemoryMB  int
	DefaultCPUs      float64
	DefaultPIDsLimit int
}

// LoadFromEnv loads configuration with secure defaults and never falls back to hardcoded signing secrets.
func LoadFromEnv() Config {
	dataDir := strings.TrimSpace(os.Getenv("WEBLINUX_DATA_DIR"))
	if dataDir == "" {
		dataDir = "./data"
	}
	absDataDir, err := filepath.Abs(dataDir)
	if err == nil {
		dataDir = absDataDir
	}

	listenAddr := strings.TrimSpace(os.Getenv("WEBLINUX_LISTEN_ADDR"))
	if listenAddr == "" {
		listenAddr = "127.0.0.1:8080"
	}

	engine := strings.ToLower(strings.TrimSpace(os.Getenv("WEBLINUX_CONTAINER_ENGINE")))
	if engine != "podman" && engine != "docker" {
		engine = "auto"
	}

	netMode := strings.ToLower(strings.TrimSpace(os.Getenv("WEBLINUX_CONTAINER_NETWORK")))
	switch netMode {
	case "bridge", "none", "slirp4netns", "pasta":
	default:
		// Never allow --network=host from environment configuration.
		netMode = ""
	}

	ttlHours := parsePositiveInt(os.Getenv("WEBLINUX_TOKEN_TTL_HOURS"), 12)
	origins := parseOrigins(os.Getenv("WEBLINUX_ALLOWED_ORIGINS"))

	return Config{
		ListenAddr:       listenAddr,
		DataDir:          dataDir,
		ContainerEngine:  engine,
		ContainerNetwork: netMode,
		BootstrapToken:   strings.TrimSpace(os.Getenv("WEBLINUX_BOOTSTRAP_TOKEN")),
		AdminPassword:    strings.TrimSpace(os.Getenv("WEBLINUX_ADMIN_PASSWORD")),
		JWTSecret:        strings.TrimSpace(os.Getenv("WEBLINUX_JWT_SECRET")),
		TokenTTL:         time.Duration(ttlHours) * time.Hour,
		AllowedOrigins:   origins,
		TLSCertPath:      strings.TrimSpace(os.Getenv("WEBLINUX_TLS_CERT")),
		TLSKeyPath:       strings.TrimSpace(os.Getenv("WEBLINUX_TLS_KEY")),
		MaxContainers:    parsePositiveInt(os.Getenv("WEBLINUX_MAX_CONTAINERS"), 8),
		DefaultMemoryMB:  parsePositiveInt(os.Getenv("WEBLINUX_DEFAULT_MEMORY_MB"), 512),
		DefaultCPUs:      parsePositiveFloat(os.Getenv("WEBLINUX_DEFAULT_CPUS"), 1.0),
		DefaultPIDsLimit: parsePositiveInt(os.Getenv("WEBLINUX_DEFAULT_PIDS_LIMIT"), 256),
	}
}

func (c Config) TLSEnabled() bool {
	return c.TLSCertPath != "" && c.TLSKeyPath != ""
}

func parsePositiveInt(raw string, fallback int) int {
	val, err := strconv.Atoi(strings.TrimSpace(raw))
	if err != nil || val <= 0 {
		return fallback
	}
	return val
}

func parsePositiveFloat(raw string, fallback float64) float64 {
	val, err := strconv.ParseFloat(strings.TrimSpace(raw), 64)
	if err != nil || val <= 0 {
		return fallback
	}
	return val
}

func parseOrigins(raw string) []string {
	defaults := []string{
		"http://localhost:3000",
		"http://127.0.0.1:3000",
		"http://localhost:5173",
		"http://127.0.0.1:5173",
		"tauri://localhost",
		"https://tauri.localhost",
	}
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return defaults
	}
	var list []string
	for _, part := range strings.Split(trimmed, ",") {
		p := strings.TrimSpace(part)
		if p != "" {
			list = append(list, p)
		}
	}
	if len(list) == 0 {
		return defaults
	}
	return list
}
