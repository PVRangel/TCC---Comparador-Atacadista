using Microsoft.AspNetCore.Mvc;
using MySql.Data.MySqlClient;
using ComparadorAtacadistaAPI.Models;

namespace ComparadorAtacadistaAPI.Controllers;

[ApiController]
[Route("api/products")]
public sealed class ProductsController(IConfiguration configuration) : ControllerBase
{
    private string ConnectionString => configuration.GetConnectionString("DefaultConnection")
        ?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection não configurada.");

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProductOffer>>> List()
    {
        const string sql = @"SELECT po.id, p.id AS product_id, p.name AS product_name, s.name AS supplier, COALESCE(p.brand,'') AS brand,
            po.price, po.package_quantity, COALESCE(po.unit_price,'') AS unit_price,
            COALESCE(p.image_url,'') AS image_url, COALESCE(c.name,'') AS category,
            COALESCE(po.availability,'Não informado pela fonte') AS availability, po.collected_at,
            COALESCE(po.product_url,'') AS product_url FROM product_offers po
            JOIN products p ON p.id=po.product_id JOIN suppliers s ON s.id=po.supplier_id
            LEFT JOIN categories c ON c.id=p.category_id ORDER BY po.collected_at DESC LIMIT 100;";
        try { await using var connection=new MySqlConnection(ConnectionString); await connection.OpenAsync();
            await using var command=new MySqlCommand(sql,connection); await using var reader=(MySqlDataReader)await command.ExecuteReaderAsync();
            var result=new List<ProductOffer>(); while(await reader.ReadAsync()) result.Add(Map(reader)); return Ok(result);
        } catch(MySqlException ex) { return Problem(title:"Não foi possível consultar o banco de dados.",detail:ex.Message,statusCode:503); }
    }

    [HttpGet("search")]
    public async Task<ActionResult<IEnumerable<ProductOffer>>> Search([FromQuery] string q)
    {
        if (string.IsNullOrWhiteSpace(q)) return Ok(Array.Empty<ProductOffer>());
        const string sql = @"SELECT po.id, p.id AS product_id, p.name AS product_name, s.name AS supplier, COALESCE(p.brand,'') AS brand,
            po.price, po.package_quantity, COALESCE(po.unit_price,'') AS unit_price,
            COALESCE(p.image_url,'') AS image_url, COALESCE(c.name,'') AS category,
            COALESCE(po.availability,'Não informado pela fonte') AS availability,
            po.collected_at, COALESCE(po.product_url,'') AS product_url
            FROM product_offers po JOIN products p ON p.id=po.product_id
            JOIN suppliers s ON s.id=po.supplier_id LEFT JOIN categories c ON c.id=p.category_id
            WHERE p.name LIKE @term OR COALESCE(p.brand,'') LIKE @term OR c.name LIKE @term
            ORDER BY po.collected_at DESC LIMIT 100;";
        try { await using var connection = new MySqlConnection(ConnectionString); await connection.OpenAsync();
            await using var command = new MySqlCommand(sql, connection); command.Parameters.AddWithValue("@term", $"%{q.Trim()}%");
            await using var reader = (MySqlDataReader)await command.ExecuteReaderAsync(); var result = new List<ProductOffer>();
            while (await reader.ReadAsync()) result.Add(Map(reader)); return Ok(result);
        } catch (MySqlException ex) { return Problem(title:"Não foi possível consultar o banco de dados.", detail:ex.Message, statusCode:503); }
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ProductOffer>> GetById(long id)
    {
        const string sql = @"SELECT po.id, p.id AS product_id, p.name AS product_name, s.name AS supplier, COALESCE(p.brand,'') AS brand,
            po.price, po.package_quantity, COALESCE(po.unit_price,'') AS unit_price,
            COALESCE(p.image_url,'') AS image_url, COALESCE(c.name,'') AS category,
            COALESCE(po.availability,'Não informado pela fonte') AS availability, po.collected_at,
            COALESCE(po.product_url,'') AS product_url FROM product_offers po
            JOIN products p ON p.id=po.product_id JOIN suppliers s ON s.id=po.supplier_id
            LEFT JOIN categories c ON c.id=p.category_id WHERE po.id=@id LIMIT 1;";
        try { await using var connection=new MySqlConnection(ConnectionString); await connection.OpenAsync();
            await using var command=new MySqlCommand(sql,connection); command.Parameters.AddWithValue("@id",id);
            await using var reader=(MySqlDataReader)await command.ExecuteReaderAsync(); if(!await reader.ReadAsync()) return NotFound(); return Ok(Map(reader));
        } catch(MySqlException ex) { return Problem(title:"Não foi possível consultar o banco de dados.",detail:ex.Message,statusCode:503); }
    }

    private static ProductOffer Map(MySqlDataReader r)
    {
        int Ord(string name) => r.GetOrdinal(name);
        string Str(string name) => r.GetString(Ord(name));
        var collectedOrdinal = Ord("collected_at");
        return new ProductOffer
        {
            Id = Convert.ToInt64(r["id"]), ProductId = Convert.ToInt64(r["product_id"]), ProductName = Str("product_name"), Supplier = Str("supplier"),
            Brand = Str("brand"), Price = r.GetDecimal(Ord("price")), PackageQuantity = Str("package_quantity"),
            UnitPrice = Str("unit_price"), ImageUrl = Str("image_url"), Category = Str("category"),
            Availability = Str("availability"), CollectedAt = r.IsDBNull(collectedOrdinal) ? null : r.GetDateTime(collectedOrdinal),
            ProductUrl = Str("product_url")
        };
    }
}
