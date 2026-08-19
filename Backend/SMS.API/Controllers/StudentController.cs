using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SMS.Application.DTOs.Student;
using SMS.Application.Interfaces.Services;

namespace SMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class StudentController : ControllerBase
{
    private readonly IStudentService _service;
    private readonly ILogger<StudentController> _logger;
    public StudentController(
     IStudentService service,
     ILogger<StudentController> logger)
    {
        _service = service;
        _logger = logger;
    }

    // Admin + Student
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        _logger.LogInformation("Getting all students.");

        var students = await _service.GetAllAsync();

        _logger.LogInformation(
            "Successfully retrieved {Count} students.",
            students.Count());

        return Ok(students);
    }

    // Admin + Student
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        _logger.LogInformation(
            "Getting student with ID {Id}.",
            id);

        var student = await _service.GetByIdAsync(id);

        if (student == null)
        {
            _logger.LogWarning(
                "Student with ID {Id} was not found.",
                id);

            return NotFound("Student not found.");
        }

        _logger.LogInformation(
            "Student with ID {Id} retrieved successfully.",
            id);

        return Ok(student);
    }

    // Admin only
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create(CreateStudentDto dto)
    {
        _logger.LogInformation(
            "Creating student with email {Email}.",
            dto.Email);

        var student = await _service.CreateAsync(dto);

        _logger.LogInformation(
            "Student created successfully with ID {Id}.",
            student.Id);

        return CreatedAtAction(
            nameof(GetById),
            new { id = student.Id },
            student);
    }

    // Admin only
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
     int id,
     UpdateStudentDto dto)
    {
        _logger.LogInformation(
            "Updating student with ID {Id}.",
            id);

        var student = await _service.UpdateAsync(id, dto);

        if (student == null)
        {
            _logger.LogWarning(
                "Student with ID {Id} was not found.",
                id);

            return NotFound("Student not found.");
        }

        _logger.LogInformation(
            "Student with ID {Id} updated successfully.",
            id);

        return Ok(student);
    }

    // Admin only
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        _logger.LogInformation(
            "Deleting student with ID {Id}.",
            id);

        var result = await _service.DeleteAsync(id);

        if (!result)
        {
            _logger.LogWarning(
                "Student with ID {Id} was not found.",
                id);

            return NotFound("Student not found.");
        }

        _logger.LogInformation(
            "Student with ID {Id} deleted successfully.",
            id);

        return NoContent();
    }

    //// TEST EXCEPTION MIDDLEWARE
    //[HttpGet("test-error")]
    //public IActionResult TestError()
    //{
    //    throw new Exception("This is a test exception.");
    //}
}