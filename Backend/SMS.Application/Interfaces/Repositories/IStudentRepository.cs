using SMS.Domain.Entities;

namespace SMS.Application.Interfaces.Repositories;

public interface IStudentRepository
{
    Task<List<Student>> GetAllAsync();

    Task<Student?> GetByIdAsync(int id);

    Task<Student> AddAsync(Student student);

    Task<Student> UpdateAsync(Student student);

    Task<bool> DeleteAsync(int id);
}