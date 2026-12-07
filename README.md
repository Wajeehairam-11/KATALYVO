# KATALYVO – Product Catalog & Inventory Management System

KATALYVO is a web-based product catalog and inventory management application built with React, Node.js, Express, and MongoDB. It helps users manage products, monitor stock levels, organize categories, and track inventory through a simple and user-friendly dashboard.

## Features

- **Dashboard:** View total products, stock units, categories, and inventory summaries.
- **Product Management:** Add and manage products with options to edit, delete, search, and sort.
- **Inventory Management:** Monitor stock levels and identify low-stock and out-of-stock products.
- **Category Management:** Organize products by category.
- **Reports:** View product and inventory summaries.
- **Notifications:** Get alerts for low-stock and out-of-stock products.
- **User Authentication:** Register and log in securely using JWT authentication.
- **Guest Mode:** Explore the application using sample data without creating an account.
- **Feedback:** Submit ratings and feedback about the application.
- **Profile Management:** View and manage profile information.
- **Settings:** Access application preferences.
- **Progressive Web App (PWA):** Install the application on supported devices.

## Technologies Used

- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Lucide React
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Git & GitHub
- Postman
- MongoDB Atlas
- Vercel
- Render

## Installation and Setup

### 1. Clone the Repository

git clone https://github.com/Wajeehairam-11/KATALYVO.git

### 2. Open the Project Folder

cd KATALYVO

### 3. Install Backend Dependencies

npm install

### 4. Install Frontend Dependencies

cd client
npm install

### 5. Configure Environment Variables

Create a `.env` file in the root project folder.

PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

### 6. Start the Development Server

Start the backend:

npm run dev

Start the frontend in another terminal:

cd client
npm run dev

Open the local URL displayed in your terminal to use KATALYVO.

## Database

KATALYVO uses MongoDB Atlas to store user accounts, product information, and feedback submissions.

Mongoose is used for database connectivity and data management.

## Project Purpose

This project was developed as part of a product catalog and inventory management internship task at Syntecxhub to demonstrate practical knowledge of React, Node.js, Express.js, MongoDB, REST API development, authentication, and inventory management.

## Author

**Shaik Wajeeha Iram**

B.Tech Computer Science and Engineering | 2025

GitHub: [Wajeehairam-11](https://github.com/Wajeehairam-11)
