using SMS.Domain.Entities;

namespace SMS.Application.Interfaces.Repositories;

public interface IUserRepository
{
    Task<User?> GetByUsernameAndPasswordAsync(
        string username,
        string password);

    Task<User?> GetByUsernameAsync(string username);

    Task AddAsync(User user);
}