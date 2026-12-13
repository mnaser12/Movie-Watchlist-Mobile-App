using System.Data;
using Microsoft.AspNetCore.Mvc;
using MovieWatchlistApi.Models;
using Oracle.ManagedDataAccess.Client;
using Oracle.ManagedDataAccess.Types;

namespace MovieWatchlistApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MoviesController : ControllerBase
    {
        private readonly string _connectionString;

        public MoviesController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("OracleConnection")
                ?? throw new InvalidOperationException("OracleConnection string not found.");
        }

        // GET: api/movies
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Movie>>> GetAllMovies()
        {
            var movies = new List<Movie>();

            try
            {
                using var conn = new OracleConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new OracleCommand("MOVIE_PACKAGE.GET_ALL_MOVIES", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.Add("P_CURSOR", OracleDbType.RefCursor, ParameterDirection.Output);

                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    movies.Add(new Movie
                    {
                        MovieId = Convert.ToInt32(reader["MOVIE_ID"]),
                        Title = reader["TITLE"].ToString() ?? string.Empty,
                        Genre = reader["GENRE"].ToString() ?? string.Empty,
                        Director = reader["DIRECTOR"].ToString() ?? string.Empty,
                        ReleaseYear = Convert.ToInt32(reader["RELEASE_YEAR"]),
                        Status = reader["STATUS"].ToString() ?? "To Watch"
                    });
                }

                return Ok(movies);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Database error retrieving movies.", detail = ex.Message });
            }
        }

        // GET: api/movies/{id}
        [HttpGet("{id:int}")]
        public async Task<ActionResult<Movie>> GetMovieById(int id)
        {
            try
            {
                using var conn = new OracleConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new OracleCommand("MOVIE_PACKAGE.GET_MOVIE_BY_ID", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.Add("P_MOVIE_ID", OracleDbType.Int32).Value = id;
                cmd.Parameters.Add("P_CURSOR", OracleDbType.RefCursor, ParameterDirection.Output);

                using var reader = await cmd.ExecuteReaderAsync();
                if (await reader.ReadAsync())
                {
                    var movie = new Movie
                    {
                        MovieId = Convert.ToInt32(reader["MOVIE_ID"]),
                        Title = reader["TITLE"].ToString() ?? string.Empty,
                        Genre = reader["GENRE"].ToString() ?? string.Empty,
                        Director = reader["DIRECTOR"].ToString() ?? string.Empty,
                        ReleaseYear = Convert.ToInt32(reader["RELEASE_YEAR"]),
                        Status = reader["STATUS"].ToString() ?? "To Watch"
                    };
                    return Ok(movie);
                }

                return NotFound(new { message = $"Movie with ID {id} not found." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Database error retrieving movie.", detail = ex.Message });
            }
        }

        // POST: api/movies
        [HttpPost]
        public async Task<ActionResult<Movie>> AddMovie([FromBody] Movie movie)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                using var conn = new OracleConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new OracleCommand("MOVIE_PACKAGE.ADD_MOVIE", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.Add("P_TITLE", OracleDbType.Varchar2).Value = movie.Title;
                cmd.Parameters.Add("P_GENRE", OracleDbType.Varchar2).Value = movie.Genre;
                cmd.Parameters.Add("P_DIRECTOR", OracleDbType.Varchar2).Value = movie.Director;
                cmd.Parameters.Add("P_RELEASE_YEAR", OracleDbType.Int32).Value = movie.ReleaseYear;
                cmd.Parameters.Add("P_STATUS", OracleDbType.Varchar2).Value = movie.Status;

                var newIdParam = new OracleParameter("P_NEW_ID", OracleDbType.Decimal)
                {
                    Direction = ParameterDirection.Output
                };
                cmd.Parameters.Add(newIdParam);

                await cmd.ExecuteNonQueryAsync();

                movie.MovieId = ((OracleDecimal)newIdParam.Value).ToInt32();
                return CreatedAtAction(nameof(GetMovieById), new { id = movie.MovieId }, movie);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Database error adding movie.", detail = ex.Message });
            }
        }

        // PUT: api/movies/{id}
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateMovie(int id, [FromBody] Movie movie)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                using var conn = new OracleConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new OracleCommand("MOVIE_PACKAGE.UPDATE_MOVIE", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.Add("P_MOVIE_ID", OracleDbType.Int32).Value = id;
                cmd.Parameters.Add("P_TITLE", OracleDbType.Varchar2).Value = movie.Title;
                cmd.Parameters.Add("P_GENRE", OracleDbType.Varchar2).Value = movie.Genre;
                cmd.Parameters.Add("P_DIRECTOR", OracleDbType.Varchar2).Value = movie.Director;
                cmd.Parameters.Add("P_RELEASE_YEAR", OracleDbType.Int32).Value = movie.ReleaseYear;
                cmd.Parameters.Add("P_STATUS", OracleDbType.Varchar2).Value = movie.Status;

                var rowsUpdatedParam = new OracleParameter("P_ROWS_UPDATED", OracleDbType.Decimal)
                {
                    Direction = ParameterDirection.Output
                };
                cmd.Parameters.Add(rowsUpdatedParam);

                await cmd.ExecuteNonQueryAsync();

                int rowsUpdated = ((OracleDecimal)rowsUpdatedParam.Value).ToInt32();
                if (rowsUpdated == 0)
                    return NotFound(new { message = $"Movie with ID {id} not found." });

                movie.MovieId = id;
                return Ok(movie);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Database error updating movie.", detail = ex.Message });
            }
        }

        // DELETE: api/movies/{id}
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteMovie(int id)
        {
            try
            {
                using var conn = new OracleConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new OracleCommand("MOVIE_PACKAGE.DELETE_MOVIE", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.Add("P_MOVIE_ID", OracleDbType.Int32).Value = id;

                var rowsDeletedParam = new OracleParameter("P_ROWS_DELETED", OracleDbType.Decimal)
                {
                    Direction = ParameterDirection.Output
                };
                cmd.Parameters.Add(rowsDeletedParam);

                await cmd.ExecuteNonQueryAsync();

                int rowsDeleted = ((OracleDecimal)rowsDeletedParam.Value).ToInt32();
                if (rowsDeleted == 0)
                    return NotFound(new { message = $"Movie with ID {id} not found." });

                return Ok(new { message = "Movie deleted successfully." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Database error deleting movie.", detail = ex.Message });
            }
        }
    }
}
