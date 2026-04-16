    # VanTask Backend Development - Setup Guide for Yogi

**Developer:** Yogi  
**Role:** Backend Developer  
**Team Lead:** Adi (Backend Lead)  
**Repository:** vantask-api  
**Start Date:** April 14, 2026  
**Phase:** Project Setup & Foundation

---

## 🎯 Your Mission

You are responsible for building the **VanTask Backend API** - the core engine that powers the entire task management system. Your work will handle authentication, database operations, business logic, and API endpoints that the frontend will consume.

---

## 📋 What You'll Build

### Week 1: Foundation (Days 1-5)
- **Day 1:** Project setup, database schema, Docker configuration
- **Day 2:** AWS Cognito integration, authentication middleware
- **Day 3:** Login endpoints, JWT verification, user management
- **Day 4:** Organizational hierarchy database models
- **Day 5:** Hierarchy CRUD API endpoints

### Week 2: Core Features (Days 6-10)
- **Day 6:** Task schema and basic CRUD operations
- **Day 7:** Task assignment logic and status management
- **Day 8:** Task filtering and user dashboard endpoints
- **Day 9:** Permission system and visibility rules
- **Day 10:** Integration testing and bug fixes

---

## 🛠️ Technology Stack

### Core Technologies
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL 15
- **ORM:** Prisma
- **Authentication:** AWS Cognito + JWT

### Additional Tools
- **Validation:** Zod
- **Testing:** Jest + Supertest
- **API Documentation:** Swagger/OpenAPI
- **Logging:** Winston
- **Environment:** dotenv

---

## 📁 Project Structure

```
vantask-api/
├── src/
│   ├── config/           # Configuration files
│   │   ├── database.ts
│   │   ├── cognito.ts
│   │   └── env.ts
│   ├── middleware/       # Express middleware
│   │   ├── auth.ts       # JWT verification
│   │   ├── rbac.ts       # Role-based access control
│   │   ├── errorHandler.ts
│   │   └── validator.ts
│   ├── routes/           # API route definitions
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── hierarchy.routes.ts
│   │   └── task.routes.ts
│   ├── controllers/      # Request handlers
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── hierarchy.controller.ts
│   │   └── task.controller.ts
│   ├── services/         # Business logic
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── hierarchy.service.ts
│   │   └── task.service.ts
│   ├── repositories/     # Database operations
│   │   ├── user.repository.ts
│   │   ├── hierarchy.repository.ts
│   │   └── task.repository.ts
│   ├── models/           # TypeScript interfaces
│   │   ├── user.model.ts
│   │   ├── hierarchy.model.ts
│   │   └── task.model.ts
│   ├── utils/            # Helper functions
│   │   ├── logger.ts
│   │   ├── response.ts
│   │   └── validators.ts
│   └── index.ts          # Application entry point
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── migrations/       # Database migrations
├── tests/
│   ├── unit/
│   └── integration/
├── docker-compose.yml    # Local development setup
├── Dockerfile
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🚀 Day 1 Tasks - Project Setup

### Task 1: Initialize Project

```bash
# Create project directory
mkdir vantask-api
cd vantask-api

# Initialize Node.js project
npm init -y

# Install core dependencies
npm install express typescript ts-node @types/node @types/express
npm install prisma @prisma/client
npm install dotenv cors helmet express-rate-limit
npm install jsonwebtoken @types/jsonwebtoken
npm install bcrypt @types/bcrypt
npm install zod
npm install winston

# Install dev dependencies
c
```

### Task 2: Configure TypeScript

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### Task 3: Setup Prisma Schema

Initialize Prisma:

```bash
npx prisma init
```

Create `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String   @id @default(uuid())
  cognitoId     String   @unique
  email         String   @unique
  firstName     String
  lastName      String
  role          String   @default("USER")
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  // Relations
  managedNodes     HierarchyNode[] @relation("Manager")
  hierarchyNodes   HierarchyNode[] @relation("Employee")
  createdTasks     Task[]          @relation("TaskCreator")
  assignedTasks    Task[]          @relation("TaskAssignee")
  projectMembers   ProjectMember[]
  comments         Comment[]
  auditLogs        AuditLog[]

  @@map("users")
}

model HierarchyNode {
  id          String   @id @default(uuid())
  employeeId  String
  managerId   String?
  level       Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  employee    User              @relation("Employee", fields: [employeeId], references: [id])
  manager     User?             @relation("Manager", fields: [managerId], references: [id])
  
  @@unique([employeeId, managerId])
  @@map("hierarchy_nodes")
}

model Task {
  id          String   @id @default(uuid())
  title       String
  description String?
  status      String   @default("TODO")
  priority    String   @default("MEDIUM")
  dueDate     DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  creatorId   String
  assigneeId  String
  projectId   String?

  // Relations
  creator     User      @relation("TaskCreator", fields: [creatorId], references: [id])
  assignee    User      @relation("TaskAssignee", fields: [assigneeId], references: [id])
  project     Project?  @relation(fields: [projectId], references: [id])
  comments    Comment[]
  subtasks    Subtask[]
  labels      TaskLabel[]

  @@map("tasks")
}

model Project {
  id          String   @id @default(uuid())
  name        String
  description String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  tasks       Task[]
  members     ProjectMember[]

  @@map("projects")
}

model ProjectMember {
  id        String   @id @default(uuid())
  projectId String
  userId    String
  role      String   @default("MEMBER")
  createdAt DateTime @default(now())

  // Relations
  project   Project @relation(fields: [projectId], references: [id])
  user      User    @relation(fields: [userId], references: [id])

  @@unique([projectId, userId])
  @@map("project_members")
}

model Comment {
  id        String   @id @default(uuid())
  content   String
  taskId    String
  userId    String
  parentId  String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  task      Task    @relation(fields: [taskId], references: [id])
  user      User    @relation(fields: [userId], references: [id])

  @@map("comments")
}

model Subtask {
  id          String   @id @default(uuid())
  title       String
  isCompleted Boolean  @default(false)
  taskId      String
  createdAt   DateTime @default(now())

  // Relations
  task        Task    @relation(fields: [taskId], references: [id])

  @@map("subtasks")
}

model TaskLabel {
  id        String   @id @default(uuid())
  name      String
  color     String
  taskId    String
  createdAt DateTime @default(now())

  // Relations
  task      Task    @relation(fields: [taskId], references: [id])

  @@map("task_labels")
}

model AuditLog {
  id          String   @id @default(uuid())
  entityType  String
  entityId    String
  action      String
  oldValue    String?
  newValue    String?
  userId      String
  createdAt   DateTime @default(now())

  // Relations
  user        User    @relation(fields: [userId], references: [id])

  @@map("audit_logs")
}
```

### Task 4: Docker Setup

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: vantask-db
    environment:
      POSTGRES_USER: vantask
      POSTGRES_PASSWORD: vantask123
      POSTGRES_DB: vantask_dev
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    container_name: vantask-redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

### Task 5: Environment Configuration

Create `.env.example`:

```env
# Server
NODE_ENV=development
PORT=5000

# Database
DATABASE_URL="postgresql://vantask:vantask123@localhost:5432/vantask_dev"

# AWS Cognito
AWS_REGION=us-east-1
COGNITO_USER_POOL_ID=your-user-pool-id
COGNITO_CLIENT_ID=your-client-id
COGNITO_CLIENT_SECRET=your-client-secret

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Redis
REDIS_URL=redis://localhost:6379

# AWS S3
AWS_S3_BUCKET=vantask-files
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key

# Email
AWS_SES_REGION=us-east-1
FROM_EMAIL=noreply@vantask.com

# Logging
LOG_LEVEL=debug
```

### Task 6: Create Basic Server

Create `src/index.ts`:

```typescript
import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.get('/api/v1', (req: Request, res: Response) => {
  res.json({ message: 'VanTask API v1.0' });
});

// Error handling
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV}`);
});
```

### Task 7: Package.json Scripts

Update `package.json`:

```json
{
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:studio": "prisma studio",
    "test": "jest",
    "lint": "eslint . --ext .ts",
    "format": "prettier --write \"src/**/*.ts\""
  }
}
```

---

## ✅ Day 1 Acceptance Criteria

- [ ] Project initialized with all dependencies
- [ ] TypeScript configured correctly
- [ ] Prisma schema created with all models
- [ ] Docker Compose file ready
- [ ] Environment variables configured
- [ ] Basic Express server running on port 5000
- [ ] Health check endpoint working: `GET /health`
- [ ] Database migrations run successfully
- [ ] Code committed to GitHub

---

## 🧪 Testing Your Work

```bash
# Start Docker containers
docker-compose up -d

# Run Prisma migrations
npm run prisma:migrate

# Start development server
npm run dev

# Test health endpoint
curl http://localhost:5000/health

# Expected response:
# {"status":"ok","timestamp":"2026-04-14T10:30:00.000Z"}
```

---

## 📚 Resources

### Documentation
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [Prisma Documentation](https://www.prisma.io/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [AWS Cognito Developer Guide](https://docs.aws.amazon.com/cognito/latest/developerguide/)

### Video Tutorials
- Node.js + TypeScript + Express Setup
- Prisma ORM Crash Course
- PostgreSQL Basics

---

## 🆘 Getting Help

### If You're Stuck:
1. **Read the error message carefully** - Most errors tell you exactly what's wrong
2. **Check the documentation** - Links provided above
3. **Google the error** - Someone has likely solved it before
4. **Ask Adi (Your Team Lead)** - He's your backend lead and mentor
5. **Message the team** - We're all learning together

### Your Support System:
- **Primary:** Adi (Backend Lead) - Your go-to for all backend questions
- **Secondary:** Manager - For escalations
- **Peer:** Work alongside Adi on backend tasks

### Common Issues:
- **Port already in use:** Change PORT in .env file
- **Database connection failed:** Check Docker is running
- **Module not found:** Run `npm install` again
- **TypeScript errors:** Check tsconfig.json configuration

---

## 📊 Daily Submission Requirements

At the end of each day:

1. **Test your code** - Make sure it runs without errors
2. **Commit your work** - Clear, descriptive commit messages
3. **Push to GitHub** - `git push origin main`
4. **Update your progress** - Let the team know you're done
5. **Document issues** - Note any problems for tomorrow

**Commit Message Format:**
```
Day 1: Project setup and database schema

- Initialized Node.js project with TypeScript
- Created Prisma schema with all models
- Setup Docker Compose for PostgreSQL
- Basic Express server running on port 5000
```

---

## 🎯 Week 1 Goals

By the end of Week 1 (Day 5), you should have:
- ✅ Complete authentication system with Cognito
- ✅ User management endpoints
- ✅ Organizational hierarchy CRUD operations
- ✅ JWT middleware working
- ✅ Database fully set up and migrated
- ✅ All endpoints tested and documented

---

## 💪 You Got This!

Remember:
- **Take your time** - Quality over speed
- **Ask questions** - No question is too small
- **Test everything** - Before you commit
- **Learn from errors** - They make you better
- **Celebrate wins** - Every working endpoint is progress

**Your work is the foundation of VanTask. Let's build something amazing!** 🚀

---

**Next:** After Day 1 completion, you'll receive Day 2 tasks for AWS Cognito integration.
