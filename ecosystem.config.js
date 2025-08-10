module.exports = {
    apps: [{
      name: "javamifi-garuda-api",
      script: "dist/app.js",
      env_production: {
        NODE_ENV: "production",
        PORT: process.env.PORT || 3000
      },
      instances: "max", // Use all available CPU cores
      exec_mode: "cluster", // Enable load balancing
      watch: false, // Disable watch mode in production
      max_memory_restart: "1G", // Restart if memory exceeds 1GB
      error_file: "logs/err.log",
      out_file: "logs/out.log",
      log_file: "logs/combined.log",
      time: true // Add timestamps to logs
    }]
  }