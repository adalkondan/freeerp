# FreeERP

A modern, open-source Enterprise Resource Planning (ERP) system built with React, TypeScript, and Vite on the frontend, and Node.js/Express with PostgreSQL on the backend.

## 🎯 Overview

FreeERP is a comprehensive business management solution designed to streamline operations across organizations. It provides tools for managing purchase orders, document analysis, and business workflows with an intuitive user interface.

## ✨ Features

- **Modern Frontend**: Built with React 18, TypeScript, and Vite for optimal performance
- **Responsive Design**: Tailwind CSS for beautiful, responsive UI
- **Document Management**: Advanced document analysis with Mistral AI OCR capabilities
- **Authentication**: Secure authentication with JWT and bcryptjs
- **Real-time Database**: Supabase integration for real-time data synchronization
- **PDF Generation**: Create and manage PDF documents
- **Spreadsheet Support**: Excel/XLSX file handling with xlsx library
- **API Integration**: RESTful API with Express.js
- **Type Safety**: Full TypeScript support across frontend and backend
- **Testing**: Vitest and React Testing Library for comprehensive testing
- **Code Quality**: ESLint for code linting and standards enforcement

## 🛠️ Tech Stack

### Frontend
- **React** 18.3.1 - UI library
- **TypeScript** 5.5.3 - Type-safe JavaScript
- **Vite** 5.4.2 - Build tool and dev server
- **Tailwind CSS** 3.4.1 - Utility-first CSS framework
- **Supabase** 2.57.4 - Backend-as-a-Service
- **Lucide React** 0.344.0 - Icon library
- **Axios** 1.13.4 - HTTP client
- **XLSX** 0.18.5 - Spreadsheet handling

### Backend
- **Node.js** with TypeScript
- **Express** 5.2.1 - Web framework
- **PostgreSQL** - Database
- **Prisma** 5.19.1 - ORM
- **Google Generative AI** 0.24.1 - AI integration
- **PDFKit** 0.17.2 - PDF generation
- **Node Cron** 4.2.1 - Scheduled tasks
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** 2.0.2 - File upload handling

### Development Tools
- **Vitest** 4.0.18 - Unit testing framework
- **React Testing Library** - Component testing
- **ESLint** 9.9.1 - Code linting
- **Nodemon** 3.1.11 - Development auto-reload

## 📦 Project Structure

```
freeerp/
├── src/                    # Frontend React application
│   ├── components/         # React components
│   ├── pages/             # Page components
│   ├── hooks/             # Custom React hooks
│   ├── utils/             # Utility functions
│   └── App.tsx            # Main application component
├── server/                # Backend Node.js/Express application
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── controllers/   # Route controllers
│   │   ├── middleware/    # Express middleware
│   │   ├── models/        # Database models
│   │   ├── services/      # Business logic
│   │   └── index.ts       # Application entry point
│   └── prisma/            # Database schema
├── supabase/              # Supabase configuration and functions
├── public/                # Static assets
├── index.html             # HTML entry point
├── vite.config.ts         # Vite configuration
├── tsconfig.json          # TypeScript configuration
├── tailwind.config.js     # Tailwind CSS configuration
├── postcss.config.js      # PostCSS configuration
├── package.json           # Frontend dependencies
├── server/package.json    # Backend dependencies
└── README.md              # This file

```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm or yarn
- PostgreSQL database
- Supabase account (for backend services)
- Google API credentials (for AI features)

### Frontend Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create environment configuration**
   ```bash
   cp .env.example .env.local
   ```

3. **Set environment variables**
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

6. **Preview production build**
   ```bash
   npm run preview
   ```

### Backend Setup

1. **Navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

4. **Configure database**
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

6. **Start production server**
   ```bash
   npm start
   ```

## 📝 Available Scripts

### Frontend

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build
- `npm run typecheck` - Type-check with TypeScript
- `npm run test` - Run unit tests with Vitest

### Backend

- `npm run dev` - Start development server with auto-reload
- `npm run start` - Start production server
- `npm run build` - Build TypeScript files
- `npm run test` - Run tests

## 🔐 Authentication

The application uses JWT (JSON Web Tokens) for secure authentication:
- Passwords are hashed with bcryptjs
- Tokens are issued upon successful login
- Protected routes validate tokens before granting access

## 📦 Features in Detail

### Purchase Order Management
- Create and manage purchase orders
- Track order status and history
- Generate PO documents

### Document Analysis
- Upload and analyze business documents
- OCR capabilities using Mistral AI
- Automated data extraction

### User Management
- Role-based access control
- User authentication and authorization
- Secure password management

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the ISC License.

## 🐛 Issues and Support

If you encounter any issues or have questions, please open an issue on GitHub.

## 🔮 Roadmap

- [ ] Advanced reporting and analytics
- [ ] Mobile application
- [ ] Enhanced AI-powered features
- [ ] Integration with external ERP systems
- [ ] Multi-language support

---

**Made with ❤️ by the FreeERP community**