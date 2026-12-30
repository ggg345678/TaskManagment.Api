using Microsoft.EntityFrameworkCore;
using TaskManagment.Api.Data;
using TaskManagment.Api.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
app.UseHttpsRedirection();
app.UseDefaultFiles();   // "/" → wwwroot/index.html
app.UseStaticFiles();    // serve css, js and images

// Seed sample tasks only when the table is empty
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    if (!await db.Tasks.AnyAsync())
    {
        db.Tasks.Add(new TaskItem { Title = "Set up project", Priority = "High" });
        db.Tasks.Add(new TaskItem { Title = "Learn EF Core", Priority = "Low" });
        await db.SaveChangesAsync();
    }
}

app.MapGet("/api/hello", () => "Hello from the Task API!");

var tasks = app.MapGroup("/api/tasks");

tasks.MapGet("/", async (AppDbContext db) =>
    await db.Tasks.ToListAsync());

tasks.MapGet("/completed", async (AppDbContext db) =>
    await db.Tasks.Where(t => t.IScompleted).ToListAsync());

tasks.MapGet("/{id:int}", async (int id, AppDbContext db) =>
    await db.Tasks.FindAsync(id) is TaskItem task
        ? Results.Ok(task)
        : Results.NotFound());

tasks.MapPost("/", async (CreateTaskDto dto, AppDbContext db) =>
{
    if (string.IsNullOrWhiteSpace(dto.Title))
        return Results.BadRequest("Title is required.");

    var task = new TaskItem
    {
        Title = dto.Title,
        Priority = dto.Priority,
        Description = dto.Description
    };
    db.Tasks.Add(task);
    await db.SaveChangesAsync();

    return Results.Created($"/api/tasks/{task.ID}", task);
});

tasks.MapPut("/{id:int}", async (int id, UpdateTaskDto dto, AppDbContext db) =>
{
    if (string.IsNullOrWhiteSpace(dto.Title))
        return Results.BadRequest("Title is required.");

    var task = await db.Tasks.FindAsync(id);
    if (task is null) return Results.NotFound();

    task.Title = dto.Title;
    task.Priority = dto.Priority;
    task.Description = dto.Description;
    task.IScompleted = dto.IsCompleted;
    task.CompleatedAT = dto.IsCompleted ? DateTime.UtcNow : null;

    await db.SaveChangesAsync();          // UPDATE only changed columns
    return Results.NoContent();
});

tasks.MapDelete("/{id:int}", async (int id, AppDbContext db) =>
{
    var task = await db.Tasks.FindAsync(id);
    if (task is null) return Results.NotFound();

    db.Tasks.Remove(task);
    await db.SaveChangesAsync();
    return Results.NoContent();
});

app.Run();

public record CreateTaskDto(string Title, string Priority = "Medium", string? Description = null);
public record UpdateTaskDto(string Title, bool IsCompleted, string Priority, string? Description = null);