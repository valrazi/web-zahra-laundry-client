require('dotenv').config(); // load .env

module.exports = {
  apps: [
    {
      name: `web-zahra-laundry-client:${process.env.PORT || 5101}`,
      script: 'node_modules/next/dist/bin/next',
      args: `start -p ${process.env.PORT || 5101}`,
      env: {
        PORT: process.env.PORT || 5101,
        NODE_ENV: 'production',
      },
    },
  ],
};
