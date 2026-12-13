-- ============================================================================
-- Project #5: Movie Watchlist Mobile Application
-- Deliverable 2: PL/SQL Package Specification and Package Body (MOVIE_PACKAGE)
-- ============================================================================

-- Package Specification
CREATE OR REPLACE PACKAGE MOVIE_PACKAGE AS
    PROCEDURE GET_ALL_MOVIES (
        p_cursor OUT SYS_REFCURSOR
    );

    PROCEDURE GET_MOVIE_BY_ID (
        p_movie_id IN  MOVIES.MOVIE_ID%TYPE,
        p_cursor   OUT SYS_REFCURSOR
    );

    PROCEDURE ADD_MOVIE (
        p_title        IN  MOVIES.TITLE%TYPE,
        p_genre        IN  MOVIES.GENRE%TYPE,
        p_director     IN  MOVIES.DIRECTOR%TYPE,
        p_release_year IN  MOVIES.RELEASE_YEAR%TYPE,
        p_status       IN  MOVIES.STATUS%TYPE,
        p_new_id       OUT MOVIES.MOVIE_ID%TYPE
    );

    PROCEDURE UPDATE_MOVIE (
        p_movie_id     IN  MOVIES.MOVIE_ID%TYPE,
        p_title        IN  MOVIES.TITLE%TYPE,
        p_genre        IN  MOVIES.GENRE%TYPE,
        p_director     IN  MOVIES.DIRECTOR%TYPE,
        p_release_year IN  MOVIES.RELEASE_YEAR%TYPE,
        p_status       IN  MOVIES.STATUS%TYPE,
        p_rows_updated OUT NUMBER
    );

    PROCEDURE DELETE_MOVIE (
        p_movie_id     IN  MOVIES.MOVIE_ID%TYPE,
        p_rows_deleted OUT NUMBER
    );
END MOVIE_PACKAGE;
/

-- Package Body
CREATE OR REPLACE PACKAGE BODY MOVIE_PACKAGE AS

    PROCEDURE GET_ALL_MOVIES (
        p_cursor OUT SYS_REFCURSOR
    ) IS
    BEGIN
        OPEN p_cursor FOR
            SELECT MOVIE_ID, TITLE, GENRE, DIRECTOR, RELEASE_YEAR, STATUS
            FROM MOVIES
            ORDER BY MOVIE_ID DESC;
    END GET_ALL_MOVIES;

    PROCEDURE GET_MOVIE_BY_ID (
        p_movie_id IN  MOVIES.MOVIE_ID%TYPE,
        p_cursor   OUT SYS_REFCURSOR
    ) IS
    BEGIN
        OPEN p_cursor FOR
            SELECT MOVIE_ID, TITLE, GENRE, DIRECTOR, RELEASE_YEAR, STATUS
            FROM MOVIES
            WHERE MOVIE_ID = p_movie_id;
    END GET_MOVIE_BY_ID;

    PROCEDURE ADD_MOVIE (
        p_title        IN  MOVIES.TITLE%TYPE,
        p_genre        IN  MOVIES.GENRE%TYPE,
        p_director     IN  MOVIES.DIRECTOR%TYPE,
        p_release_year IN  MOVIES.RELEASE_YEAR%TYPE,
        p_status       IN  MOVIES.STATUS%TYPE,
        p_new_id       OUT MOVIES.MOVIE_ID%TYPE
    ) IS
    BEGIN
        SELECT MOVIES_SEQ.NEXTVAL INTO p_new_id FROM DUAL;

        INSERT INTO MOVIES (MOVIE_ID, TITLE, GENRE, DIRECTOR, RELEASE_YEAR, STATUS)
        VALUES (p_new_id, p_title, p_genre, p_director, p_release_year, p_status);

        COMMIT;
    END ADD_MOVIE;

    PROCEDURE UPDATE_MOVIE (
        p_movie_id     IN  MOVIES.MOVIE_ID%TYPE,
        p_title        IN  MOVIES.TITLE%TYPE,
        p_genre        IN  MOVIES.GENRE%TYPE,
        p_director     IN  MOVIES.DIRECTOR%TYPE,
        p_release_year IN  MOVIES.RELEASE_YEAR%TYPE,
        p_status       IN  MOVIES.STATUS%TYPE,
        p_rows_updated OUT NUMBER
    ) IS
    BEGIN
        UPDATE MOVIES
        SET TITLE        = p_title,
            GENRE        = p_genre,
            DIRECTOR     = p_director,
            RELEASE_YEAR = p_release_year,
            STATUS       = p_status
        WHERE MOVIE_ID   = p_movie_id;

        p_rows_updated := SQL%ROWCOUNT;
        COMMIT;
    END UPDATE_MOVIE;

    PROCEDURE DELETE_MOVIE (
        p_movie_id     IN  MOVIES.MOVIE_ID%TYPE,
        p_rows_deleted OUT NUMBER
    ) IS
    BEGIN
        DELETE FROM MOVIES
        WHERE MOVIE_ID = p_movie_id;

        p_rows_deleted := SQL%ROWCOUNT;
        COMMIT;
    END DELETE_MOVIE;

END MOVIE_PACKAGE;
/
