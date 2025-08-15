module.exports = {
  apps: [{
    name: 'gradius-game',
    script: 'python3',
    args: ['-m', 'http.server', '3000'],
    cwd: '/home/user/webapp',
    env: {
      NODE_ENV: 'development'
    },
    log_file: './logs/gradius.log',
    out_file: './logs/gradius.out.log',
    error_file: './logs/gradius.error.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss',
    merge_logs: true
  }]
};