# FiveM Server Management Panel

A comprehensive web-based management panel for FiveM servers built with React, FastAPI, and MongoDB.

## Features

### 🔐 Authentication System
- Secure JWT-based authentication
- Default admin user: `admin` / `admin123`
- Session persistence across browser refreshes

### 📊 Dashboard
- Real-time server status monitoring
- Player count and server metrics
- CPU and memory usage tracking
- Server uptime display
- Quick action buttons for common tasks

### 🖥️ Server Management
- Start/Stop/Restart server controls
- Live server status monitoring
- Performance metrics visualization
- Resource usage graphs (CPU, Memory, Players)

### 👥 Player Management
- View all connected players
- Search and filter players by name/Steam ID
- Player status indicators (Online, Banned, Whitelisted)
- Player actions:
  - Kick players with custom reasons
  - Ban/Unban players
  - Manage whitelist
- Player statistics and playtime tracking

### 📦 Resource Management
- View all server resources
- Resource status indicators (Running, Stopped, Error)
- Control resources:
  - Start/Stop individual resources
  - Restart resources
  - Mass resource management
- Resource information (Version, Author, Description)
- Resource statistics

### 📝 Logs Viewer
- Real-time server log streaming
- Log level filtering (Info, Warning, Error)
- Search functionality
- Auto-refresh toggle
- Export logs to text file
- Log statistics and counts

## Technology Stack

### Frontend
- **React** with React Router for SPA navigation
- **Tailwind CSS** for styling with custom design system
- **Axios** for API communication
- **Lucide React** for icons
- Modern glassmorphism design with gaming aesthetics

### Backend
- **FastAPI** for REST API
- **MongoDB** with Motor (async driver)
- **JWT** authentication with PassLib
- **WebSockets** for real-time updates
- **PSUtil** for system monitoring

## Quick Start

### Prerequisites
- Node.js and npm/yarn
- Python 3.11+
- MongoDB

### Installation

1. **Clone and navigate to the project**
```bash
git clone <repository>
cd fivem-panel
```

2. **Install dependencies**
```bash
# Frontend
cd frontend
yarn install

# Backend
cd ../backend
pip install -r requirements.txt
```

3. **Set up environment variables**
```bash
# Backend .env
MONGO_URL=mongodb://localhost:27017
DB_NAME=fivem_panel
CORS_ORIGINS=*

# Frontend .env
REACT_APP_BACKEND_URL=http://localhost:8001
```

4. **Initialize database**
```bash
cd backend
python init_db.py
```

5. **Start the application**
```bash
# Start backend
cd backend
uvicorn server:app --host 0.0.0.0 --port 8001

# Start frontend
cd frontend
yarn start
```

## Default Credentials
- **Username:** `admin`
- **Password:** `admin123`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/register` - Register new admin (protected)

### Server Management
- `GET /api/server/status` - Get server status and metrics
- `POST /api/server/start` - Start server
- `POST /api/server/stop` - Stop server
- `POST /api/server/restart` - Restart server

### Player Management
- `GET /api/players` - Get all players
- `POST /api/players/{id}/kick` - Kick player
- `POST /api/players/{id}/ban` - Ban player
- `POST /api/players/{id}/whitelist` - Whitelist player

### Resource Management
- `GET /api/resources` - Get all resources
- `POST /api/resources/{name}/restart` - Restart resource
- `POST /api/resources/{name}/stop` - Stop resource

### Logs
- `GET /api/logs` - Get server logs
- `WS /ws` - WebSocket for real-time updates

## Configuration

### FiveM Integration
The application currently uses mock data for demonstration. To integrate with a real FiveM server:

1. **Replace mock functions in `server.py`:**
   - `get_fivem_server_status()`
   - `get_fivem_players()`
   - `get_fivem_resources()`

2. **Implement FiveM RCON/API integration:**
   - Use FiveM's REST API endpoints
   - Implement RCON commands for server control
   - Set up log file monitoring

### Customization
- **Theme:** Modify CSS variables in `App.css`
- **Features:** Add new components in `src/components/`
- **API:** Extend endpoints in `backend/server.py`

## Security Notes

🔒 **Important for Production:**
- Change default admin credentials
- Use strong JWT secrets
- Enable HTTPS
- Configure proper CORS origins
- Implement rate limiting
- Set up proper logging and monitoring

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Open an issue on GitHub
- Check the documentation
- Review the API endpoints

---

**Built with ❤️ for the FiveM community**