using System.Text;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySql.Data.MySqlClient;
using ComparadorAtacadistaAPI.Models;
using ComparadorAtacadistaAPI.Services;

namespace ComparadorAtacadistaAPI.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController(IConfiguration configuration, TokenService tokens) : ControllerBase
{
    private static readonly Regex EmailPattern = new(@"^[^@\s]+@[^@\s]+\.[^@\s]+$", RegexOptions.Compiled);

    private string ConnectionString => configuration.GetConnectionString("DefaultConnection")
        ?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection não configurada.");

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest request)
    {
        var name = (request.Name ?? "").Trim();
        var email = (request.Email ?? "").Trim().ToLowerInvariant();
        var password = request.Password ?? "";

        if (name.Length < 2 || name.Length > 160)
            return BadRequest(new { error = "Informe um nome com 2 a 160 caracteres." });
        if (email.Length > 190 || !EmailPattern.IsMatch(email))
            return BadRequest(new { error = "Informe um e-mail válido." });
        // BCrypt considera apenas os primeiros 72 bytes da senha.
        if (password.Length < 8 || Encoding.UTF8.GetByteCount(password) > 72)
            return BadRequest(new { error = "A senha deve ter entre 8 e 72 caracteres." });

        var hash = BCrypt.Net.BCrypt.HashPassword(password);
        try
        {
            await using var connection = new MySqlConnection(ConnectionString);
            await connection.OpenAsync();
            await using var command = new MySqlCommand(
                "INSERT INTO users(name,email,password_hash) VALUES(@name,@email,@hash);", connection);
            command.Parameters.AddWithValue("@name", name);
            command.Parameters.AddWithValue("@email", email);
            command.Parameters.AddWithValue("@hash", hash);
            await command.ExecuteNonQueryAsync();

            return Ok(Issue(new UserDto(command.LastInsertedId, name, email)));
        }
        catch (MySqlException ex) when (ex.Number == 1062) // chave única (e-mail) duplicada
        {
            return Problem(title: "E-mail já cadastrado.", statusCode: 409);
        }
        catch (MySqlException ex)
        {
            return DbError(ex);
        }
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest request)
    {
        var email = (request.Email ?? "").Trim().ToLowerInvariant();
        var password = request.Password ?? "";
        const string invalid = "E-mail ou senha inválidos.";

        try
        {
            await using var connection = new MySqlConnection(ConnectionString);
            await connection.OpenAsync();
            await using var command = new MySqlCommand(
                "SELECT id, name, email, password_hash FROM users WHERE email=@email LIMIT 1;", connection);
            command.Parameters.AddWithValue("@email", email);
            await using var reader = (MySqlDataReader)await command.ExecuteReaderAsync();

            if (!await reader.ReadAsync()) return Unauthorized(new { error = invalid });

            var user = new UserDto(Convert.ToInt64(reader["id"]), reader.GetString("name"), reader.GetString("email"));
            var hash = reader.GetString("password_hash");
            if (!BCrypt.Net.BCrypt.Verify(password, hash)) return Unauthorized(new { error = invalid });

            return Ok(Issue(user));
        }
        catch (MySqlException ex)
        {
            return DbError(ex);
        }
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<UserDto>> Me()
    {
        var userId = CurrentUser.Id(User);
        if (userId is null) return Unauthorized();

        try
        {
            await using var connection = new MySqlConnection(ConnectionString);
            await connection.OpenAsync();
            await using var command = new MySqlCommand(
                "SELECT id, name, email FROM users WHERE id=@id LIMIT 1;", connection);
            command.Parameters.AddWithValue("@id", userId.Value);
            await using var reader = (MySqlDataReader)await command.ExecuteReaderAsync();

            if (!await reader.ReadAsync()) return NotFound();
            return Ok(new UserDto(Convert.ToInt64(reader["id"]), reader.GetString("name"), reader.GetString("email")));
        }
        catch (MySqlException ex)
        {
            return DbError(ex);
        }
    }

    private AuthResponse Issue(UserDto user)
    {
        var (token, expiresAt) = tokens.Create(user.Id, user.Email);
        return new AuthResponse(token, expiresAt, user);
    }

    private ObjectResult DbError(MySqlException ex) =>
        Problem(title: "Não foi possível consultar o banco de dados.", detail: ex.Message, statusCode: 503);
}
