using BackendPruebaTecnica.Infraestructure.Routing;
using BackendPruebaTecnica.Models;
using Microsoft.AspNetCore.Mvc.ApplicationModels;
using Microsoft.EntityFrameworkCore;
using BackendPruebaTecnica.Services;
using BackendPruebaTecnica.Repositories;
using Microsoft.Extensions.FileProviders;


var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

// Add DbContext with PostgreSQL

builder.Services.AddDbContext<PruebaTecnicaCoinkContext>(options => options.UseNpgsql(builder.Configuration.GetConnectionString("postgresqlConnectionString")));

// Add Repositories
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<ILocationRepository, LocationRepository>();

// add UserService

builder.Services.AddScoped<UserService>();
builder.Services.AddScoped<LocationService>();

builder.Services.AddControllers(options =>
{
    options.Conventions.Add(new RouteTokenTransformerConvention(new ApiPrefixTransform("api")));
});
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

var spaDistPath = Path.Combine(app.Environment.ContentRootPath, "frontend", "dist");
if (Directory.Exists(spaDistPath))
{
    var spaFileProvider = new PhysicalFileProvider(spaDistPath);

    app.UseDefaultFiles(new DefaultFilesOptions
    {
        FileProvider = spaFileProvider,
        RequestPath = ""
    });

    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = spaFileProvider,
        RequestPath = ""
    });
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.MapFallback(async context =>
{
    if (context.Request.Path.StartsWithSegments("/api") || context.Request.Path.StartsWithSegments("/openapi"))
    {
        context.Response.StatusCode = StatusCodes.Status404NotFound;
        return;
    }

    var indexPath = Path.Combine(spaDistPath, "index.html");
    if (!File.Exists(indexPath))
    {
        context.Response.StatusCode = StatusCodes.Status404NotFound;
        await context.Response.WriteAsync("Frontend build not found. Run: npm --prefix frontend run build");
        return;
    }

    context.Response.ContentType = "text/html; charset=utf-8";
    await context.Response.SendFileAsync(indexPath);
});

app.Run();
