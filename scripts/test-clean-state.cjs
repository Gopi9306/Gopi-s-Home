const http = require('http');
const express = require('express');
const cors = require('cors');

// Dynamically test endpoints using in-process server
async function testInProcess() {
  const { handleAuthRequest } = require('../server/dist-server/authHandler.cjs' || {});
}
