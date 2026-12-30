using System.Text.Json.Serialization;
namespace TaskManagment.Api.Models
{
    public class TaskItem
    {
        public int ID { get; set; }
        public String Title { get; set; }
        [JsonPropertyName("isCompleted")]
        public bool IScompleted { get; set; }
        public DateTime? CompleatedAT { get; set; }
        public String Priority { get; set; }
        public DateTime CreatedAT { get; set; }  = DateTime.UtcNow;

        public string? Description { get; set; }

    }
}
