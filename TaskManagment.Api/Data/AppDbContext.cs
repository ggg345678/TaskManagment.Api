using Microsoft.EntityFrameworkCore;
using TaskManagment.Api.Models;

namespace TaskManagment.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options) { }

        public DbSet<TaskItem> Tasks => Set<TaskItem>();



    }
}
