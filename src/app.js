import express from 'express';
import { engine } from 'express-handlebars';
import { Server } from 'socket.io';
import { createServer } from 'http';
import ProductManager from './managers/ProductManager.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

// Configurar Handlebars
app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, '../views'));

// Inicializar ProductManager
const productManager = new ProductManager(path.join(__dirname, 'data/products.json'));
await productManager.initialize();

// Vista Home - Lista estática
app.get('/', (req, res) => {
  const products = productManager.getProducts();
  res.render('home', { products });
});

// Vista RealTime - Con WebSockets
app.get('/realtimeproducts', (req, res) => {
  res.render('realTimeProducts');
});

// WebSockets
io.on('connection', (socket) => {
  console.log('Cliente conectado');
  
  // Enviar productos al conectarse
  socket.emit('productos', productManager.getProducts());

  // Crear producto
  socket.on('nuevoProducto', async (data) => {
    try {
      await productManager.addProduct(data);
      io.emit('productos', productManager.getProducts());
    } catch (error) {
      socket.emit('error', error.message);
    }
  });

  // Eliminar producto
  socket.on('eliminarProducto', async (id) => {
    try {
      await productManager.deleteProduct(id);
      io.emit('productos', productManager.getProducts());
    } catch (error) {
      socket.emit('error', error.message);
    }
  });

  socket.on('disconnect', () => {
    console.log('Cliente desconectado');
  });
});

// Iniciar servidor
httpServer.listen(8080, () => {
  console.log('Servidor en http://localhost:8080');
});
