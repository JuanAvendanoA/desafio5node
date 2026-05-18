const express = require("express");
const cors = require("cors");
const pool = require("./db");
const logger = require("./middlewares/logger");

const app = express();
app.use(cors());
app.use(express.json());
app.use(logger); // Middleware de logging

//======================================
// Ruta GET / Joyas (HATEOAS)
//======================================
app.get("/joyas", async (req, res) => {
  try {
    let { limits = 10, page = 1, order_by = "id_ASC" } = req.query;
    limits = parseInt(limits);
    page = parseInt(page);

    const [field, order] = order_by.split("_"); // separar campo y orden
    const offset = (page - 1) * limits;

    const result = await pool.query(
      `SELECT * FROM inventario ORDER BY ${field} ${order} LIMIT $1 OFFSET $2`,
      [limits, offset],
    );

    //HATEOAS
    const total = await pool.query("SELECT COUNT(*) FROM inventariio");
    const totalpages = Math.ceil(total.rows[0].count / limits);

    const response = {
      page,
      totalPages,
      limits,
      data: result.rows,
      _links: {
        self: `/joyas?limits=${limits}&page=${page}&order_by=${order_by}`,
        next:
          page < totalPages
            ? `/joyas?limits=${limits}&page=${page + 1}&order_by=${order_by}`
            : null,
        prev:
          page > 1
            ? `/joyas?limits=${limits}&page=${page - 1}&order_by=${order_by}`
            : null,
      },
    };

    res.json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener las joyas" });
  }
});

//======================================
// Ruta GET / Joyas / Filtros
//======================================

app.get("/joyas/filtros", async (req, res) => {
  try {
    const {
      precio_min = 0,
      precion_max = 1000000,
      categoria,
      metal,
    } = req.query;

    let query = `SELECT * FROM inventario WHERE precio >= $1 AND precio <= $2`;
    const params = [precio_min, precio_max];

    if (categoria) {
      params.push(categoria);
      query += ` AND categoria = $${params.length}`;
    }
    if (metal) {
      params.push(metal);
      query += ` AND metal = $${params.length}`;
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al filtrar las joyas" });
  }
});

//======================================
// Servidor
//======================================
const PORT = 3000;
app.listen(PORT, () =>
  console.log(`Servidor corriendo en http://localhost:${PORT}`),
);
