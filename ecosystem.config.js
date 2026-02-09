module.exports = {
  apps: [{
    name: 'parking-backend',
    script: 'dist/server.js',
    cwd: '/var/www/parking-platform/backend',
    instances: 1,
    exec_mode: 'fork',
    autorestart: true,
    env: { PORT: 8602 },
    error_file: '/var/www/parking-platform/logs/backend-error.log',
    out_file: '/var/www/parking-platform/logs/backend-out.log'
  }]
}
