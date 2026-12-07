using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySql.Data.MySqlClient;
using ComparadorAtacadistaAPI.Models;
using ComparadorAtacadistaAPI.Services;

namespace ComparadorAtacadistaAPI.Controllers;

[ApiController]
[Authorize]
[Route("api/favorites")]
public sealed class FavoritesController(IConfiguration configuration) : ControllerBase
{
    private string ConnectionString => configuration.GetConnectionString("DefaultConnection")
        ?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection não configurada.");

    [HttpGet]
    public async Task<ActionResult<IEnumerable<FavoriteDto>>> List()
    {
        var userId = CurrentUser.Id(User);
        if (userId is null) return Unauthorized();

        const string sql = @"SELECT f.product_id, p.name AS product_name, COALESCE(p.brand,'') AS brand,
            COALESCE(p.image_url,'') AS image_url, COALESCE(c.name,'') AS category, f.created_at
            FROM favorites f JOIN products p ON p.id=f.product_id
            LEFT JOIN categories c ON c.id=p.category_id
            WHERE f.user_id=@user ORDER BY f.created_at DESC;";
        try
        {
            await using var connection = new MySqlConnection(ConnectionString);
            await connection.OpenAsync();
            await using var command = new MySqlCommand(sql, connection);
            command.Parameters.AddWithValue("@user", userId.Value);
            await using var reader = (MySqlDataReader)await command.ExecuteReaderAsync();

            var result = new List<FavoriteDto>();
            while (await reader.ReadAsync())
            {
                result.Add(new FavoriteDto(
                    Convert.ToInt64(reader["product_id"]),
                    reader.GetString("product_name"),
                    reader.GetString("brand"),
                    reader.GetString("image_url"),
                    reader.GetString("category"),
                    reader.GetDateTime("created_at")));
            }
            return Ok(result);
        }
        catch (MySqlException ex)
        {
            return DbError(ex);
        }
    }

    [HttpPost("{productId:long}")]
    public async Task<IActionResult> Add(long productId)
    {
        var userId = CurrentUser.Id(User);
        if (userId is null) return Unauthorized();

        try
        {
            await using var connection = new MySqlConnection(ConnectionString);
            await connection.OpenAsync();
            await using var command = new MySqlCommand(
                "INSERT INTO favorites(user_id,product_id) VALUES(@user,@product);", connection);
            command.Parameters.AddWithValue("@user", userId.Value);
            command.Parameters.AddWithValue("@product", productId);
            await command.ExecuteNonQueryAsync();
            return NoContent();
        }
        catch (MySqlException ex) when (ex.Number == 1062) // já era favorito: operação idempotente
        {
            return NoContent();
        }
        catch (MySqlException ex) when (ex.Number == 1452) // produto inexistente (chave estrangeira)
        {
            return NotFound(new { error = "Produto não encontrado." });
        }
        catch (MySqlException ex)
        {
            return DbError(ex);
        }
    }

    [HttpDelete("{productId:long}")]
    public async Task<IActionResult> Remove(long productId)
    {
        var userId = CurrentUser.Id(User);
        if (userId is null) return Unauthorized();

        try
        {
            await using var connection = new MySqlConnection(ConnectionString);
            await connection.OpenAsync();
            await using var command = new MySqlCommand(
                "DELETE FROM favorites WHERE user_id=@user AND product_id=@product;", connection);
            command.Parameters.AddWithValue("@user", userId.Value);
            command.Parameters.AddWithValue("@product", productId);
            await command.ExecuteNonQueryAsync();
            return NoContent();
        }
        catch (MySqlException ex)
        {
            return DbError(ex);
        }
    }

    private ObjectResult DbError(MySqlException ex) =>
        Problem(title: "Não foi possível consultar o banco de dados.", detail: ex.Message, statusCode: 503);
}
