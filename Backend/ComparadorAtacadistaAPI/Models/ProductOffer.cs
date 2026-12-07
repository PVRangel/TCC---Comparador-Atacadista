namespace ComparadorAtacadistaAPI.Models;

public sealed class ProductOffer
{
    public long Id { get; set; }
    public long ProductId { get; set; }
    public string ProductName { get; set; } = "";
    public string Supplier { get; set; } = "";
    public string Brand { get; set; } = "";
    public decimal Price { get; set; }
    public string PackageQuantity { get; set; } = "";
    public string UnitPrice { get; set; } = "";
    public string ImageUrl { get; set; } = "";
    public string Category { get; set; } = "";
    public string Availability { get; set; } = "Não informado pela fonte";
    public DateTime? CollectedAt { get; set; }
    public string ProductUrl { get; set; } = "";
}
