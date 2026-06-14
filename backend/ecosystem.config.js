// PM2 ecosystem config untuk menjalankan backend di production
module.exports = {
  apps: [
    {
      name: 'runner-pm2-backend',
      script: './src/server.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
