using Serilog;
using SMS.API.Middleware;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using SMS.Application.Interfaces.Repositories;
using SMS.Application.Interfaces.Services;
using SMS.Application.Services;
using SMS.Infrastructure.Data;
using SMS.Infrastructure.Repositories;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// ==================================================
// SERILOG
// ==================================================

Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .WriteTo.File(
        "Logs/app-.log",
        rollingInterval: RollingInterval.Day)
    .CreateLogger();

builder.Host.UseSerilog();


// ==================================================
// CORS
// ==================================================

builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularPolicy", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:4200",
                "https://localhost:4200"
            )
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});


// ==================================================
// CONTROLLERS
// ==================================================

builder.Services.AddControllers();

builder.Services.AddEndpointsApiExplorer();


// ==================================================
// SWAGGER + JWT
// ==================================================

builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter your JWT token"
    });

    options.AddSecurityRequirement(document =>
        new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", document)] = []
        });
});


// ==================================================
// DATABASE
// ==================================================

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    ));


// ==================================================
// JWT AUTHENTICATION
// ==================================================

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,

            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],

            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(
                    builder.Configuration["Jwt:Key"]!
                )
            )
        };
    });


// ==================================================
// AUTHORIZATION
// ==================================================

builder.Services.AddAuthorization();


// ==================================================
// DEPENDENCY INJECTION
// ==================================================

builder.Services.AddScoped<IStudentRepository, StudentRepository>();
builder.Services.AddScoped<IStudentService, StudentService>();

builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IAuthService, AuthService>();


// ==================================================
// BUILD
// ==================================================

var app = builder.Build();


// ==================================================
// CORS
// ==================================================

app.UseCors("AngularPolicy");


// ==================================================
// SWAGGER
// ==================================================

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}


// ==================================================
// HTTPS
// ==================================================

app.UseHttpsRedirection();


// ==================================================
// EXCEPTION MIDDLEWARE
// ==================================================

app.UseMiddleware<ExceptionMiddleware>();


// ==================================================
// AUTHENTICATION
// ==================================================

app.UseAuthentication();


// ==================================================
// AUTHORIZATION
// ==================================================

app.UseAuthorization();


// ==================================================
// CONTROLLERS
// ==================================================

app.MapControllers();


// ==================================================
// RUN
// ==================================================

app.Run();