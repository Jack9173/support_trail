# Use an official Node runtime
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install dependencies first (leverages Docker cache for faster builds)
COPY package.json package-lock.json* ./
RUN npm install

# Copy the rest of the frontend code
COPY . .

# Expose Vite's default port
EXPOSE 5173

# Start the Vite development server
CMD ["npm", "run", "dev"]