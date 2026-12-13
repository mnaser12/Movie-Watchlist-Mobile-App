using System.ComponentModel.DataAnnotations;

namespace MovieWatchlistApi.Models
{
    public class Movie
    {
        public int MovieId { get; set; }

        [Required(ErrorMessage = "Movie title is required.")]
        [StringLength(200, MinimumLength = 1, ErrorMessage = "Title must be between 1 and 200 characters.")]
        public string Title { get; set; } = string.Empty;

        [Required(ErrorMessage = "Genre is required.")]
        [StringLength(100, MinimumLength = 2, ErrorMessage = "Genre must be between 2 and 100 characters.")]
        public string Genre { get; set; } = string.Empty;

        [Required(ErrorMessage = "Director name is required.")]
        [StringLength(150, MinimumLength = 2, ErrorMessage = "Director must be between 2 and 150 characters.")]
        public string Director { get; set; } = string.Empty;

        [Range(1888, 2035, ErrorMessage = "Release year must be between 1888 and 2035.")]
        public int ReleaseYear { get; set; }

        [Required(ErrorMessage = "Watch status is required.")]
        [RegularExpression("^(Watched|To Watch)$", ErrorMessage = "Status must be either 'Watched' or 'To Watch'.")]
        public string Status { get; set; } = "To Watch";
    }
}
