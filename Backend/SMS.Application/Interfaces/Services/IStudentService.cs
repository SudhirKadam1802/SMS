using SMS.Application.DTOs.Student;

namespace SMS.Application.Interfaces.Services;

public interface IStudentService
{
    Task<List<StudentDto>> GetAllAsync();

    Task<StudentDto?> GetByIdAsync(int id);

    Task<StudentDto> CreateAsync(CreateStudentDto dto);

    Task<StudentDto?> UpdateAsync(int id, UpdateStudentDto dto);

    Task<bool> DeleteAsync(int id);
}