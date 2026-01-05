# Kubernetes Cluster Management Application

A full-stack web application for managing Kubernetes clusters with a React frontend and Express backend API.

## Features

### Implemented Features

- **User Authentication**: Login page with JWT-based authentication using static user accounts
- **Projects Management**: List all projects with search functionality
- **Clusters Management**: 
  - View clusters in a table format with status icons
  - Sort clusters by name (ascending/descending)
  - Search clusters by name and region
  - Edit cluster details (version, node count, labels)
  - Delete clusters with confirmation dialog
- **Cluster Creation Wizard**: Multi-step wizard for creating new clusters
  - Step 1: Basic information (name, region, version)
  - Step 2: Capacity (node count, labels with common label suggestions)
  - Step 3: Summary review before creation
- **Route Protection**: All routes except login are protected and require authentication
- **Real-time UI**: Updates reflect immediately after operations

## Tech Stack

### Frontend
- React 18 with TypeScript
- Material-UI (MUI) for components
- React Router for navigation
- Axios for API calls
- Vite for build tooling

### Backend
- Node.js with Express
- TypeScript
- JWT for authentication
- File-based JSON storage for mock data

## Project Structure

```
TakeHomeAssignment/
├── backend/
│   ├── src/
│   │   ├── routes/          # API route handlers
│   │   ├── services/        # Business logic (data, tokens)
│   │   ├── middleware/      # Auth middleware
│   │   ├── types/           # TypeScript interfaces
│   │   └── server.ts        # Express server setup
│   ├── data/                # JSON mock data files
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service layer
│   │   ├── context/         # React contexts (Auth)
│   │   ├── utils/           # Utility functions
│   │   └── types/           # TypeScript interfaces
│   └── package.json
├── docker-compose.yml       # Docker orchestration
├── Dockerfile.backend       # Backend container
├── Dockerfile.frontend      # Frontend container
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js 20+ and npm
- Docker and Docker Compose (optional, for containerized deployment)

### Development Setup

#### Backend

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional):
```env
PORT=3001
JWT_SECRET=your-secret-key-change-in-production
```

4. Start the development server:
```bash
npm run dev
```

The backend API will be available at `http://localhost:3001`

#### Frontend

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Docker Setup

To run the entire application with Docker Compose:

```bash
docker-compose up --build
```

This will:
- Build both backend and frontend containers
- Start the backend API on port 3001
- Start the frontend UI on port 80 (http://localhost)

To stop the containers:
```bash
docker-compose down
```

## Usage

### Login Credentials

The application comes with three pre-configured user accounts:

1. **Admin User**
   - Email: `admin@example.com`
   - Password: `Admin123!`
   - Role: admin

2. **Viewer User**
   - Email: `viewer@example.com`
   - Password: `Viewer123!`
   - Role: viewer

3. **Demo User**
   - Email: `demo@example.com`
   - Password: `Demo123!`
   - Role: user

### Application Flow

1. **Login**: Start at `/login` and authenticate with one of the above credentials
2. **Projects**: After login, you'll see the projects list page
3. **Clusters**: Click on a project to view its clusters
4. **Create Cluster**: Click "Create New" to start the cluster creation wizard
5. **Edit Cluster**: Click the edit icon on any cluster to modify its details
6. **Delete Cluster**: Click the delete icon and confirm to remove a cluster

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email and password
- `POST /api/auth/logout` - Logout (client-side token removal)

### Projects
- `GET /api/projects` - Get all projects (requires authentication)

### Clusters
- `GET /api/projects/:projectId/clusters` - Get clusters for a project
- `GET /api/projects/:projectId/clusters/:clusterId` - Get a specific cluster
- `POST /api/projects/:projectId/clusters` - Create a new cluster
- `PUT /api/projects/:projectId/clusters/:clusterId` - Update a cluster
- `DELETE /api/projects/:projectId/clusters/:clusterId` - Delete a cluster

### Metadata
- `GET /api/regions` - Get available regions
- `GET /api/versions` - Get available Kubernetes versions

## Testing

### Backend Tests

Run backend tests:
```bash
cd backend
npm test
```

### Frontend Tests

Run frontend tests:
```bash
cd frontend
npm test
```

## Design Decisions & Tradeoffs

### Authentication
- **Decision**: JWT tokens stored in localStorage
- **Rationale**: Simple, stateless authentication suitable for a mock application
- **Tradeoff**: localStorage is vulnerable to XSS attacks, but acceptable for this use case

### Data Storage
- **Decision**: File-based JSON storage instead of a database
- **Rationale**: Simple, no database setup required, easy to reset/modify
- **Tradeoff**: Not suitable for production with concurrent writes, but fine for a demo

### Frontend Framework
- **Decision**: React 18 with TypeScript and Material-UI
- **Rationale**: Modern, type-safe, and Material-UI provides consistent, accessible components
- **Alternative Considered**: Angular - React was chosen for faster development and larger ecosystem

### Build Tool
- **Decision**: Vite for frontend, TypeScript compiler for backend
- **Rationale**: Vite offers fast development experience and builds
- **Tradeoff**: Different build systems, but both are well-suited for their respective roles

### Docker Strategy
- **Decision**: Separate Dockerfiles for frontend and backend, orchestrated with docker-compose
- **Rationale**: Allows independent scaling and deployment
- **Tradeoff**: More complex than monolith, but more maintainable

## Known Limitations

1. **No Database**: Data is stored in JSON files, so changes are not persistent across container restarts (unless volumes are properly configured)
2. **Single-User Concurrency**: File-based storage may have issues with concurrent writes (mitigated by file locking in Node.js, but not production-ready)
3. **No Real-time Updates**: Cluster status doesn't update automatically (polling could be added as a bonus feature)
4. **Basic Error Handling**: Error messages could be more user-friendly in some cases
5. **No Input Validation on Frontend**: Some validation happens only on the backend (could be improved with form libraries)
6. **No Pagination**: All clusters are loaded at once (could be an issue with many clusters)

## Future Improvements

- Add database (PostgreSQL/MongoDB) for persistent storage
- Implement WebSocket for real-time cluster status updates
- Add pagination for large datasets
- Improve error handling and user feedback
- Add comprehensive unit and integration tests
- Implement role-based access control (RBAC)
- Add cluster status simulation/updates
- Implement cluster filtering and advanced search
- Add export/import functionality for clusters
- Implement audit logging

## License

This project is a take-home assignment and is for evaluation purposes only.

