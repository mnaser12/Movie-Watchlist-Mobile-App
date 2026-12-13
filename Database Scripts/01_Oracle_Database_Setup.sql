-- ============================================================================
-- Project #5: Movie Watchlist Mobile Application
-- Deliverable 1: Oracle Database Table, Sequence, and Sample Records
-- ============================================================================

-- Drop existing objects if re-running script
BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE MOVIES CASCADE CONSTRAINTS';
EXCEPTION
    WHEN OTHERS THEN NULL;
END;
/

BEGIN
    EXECUTE IMMEDIATE 'DROP SEQUENCE MOVIES_SEQ';
EXCEPTION
    WHEN OTHERS THEN NULL;
END;
/

-- 1. Create MOVIES Table
CREATE TABLE MOVIES (
    MOVIE_ID     NUMBER PRIMARY KEY,
    TITLE        VARCHAR2(100) NOT NULL,
    GENRE        VARCHAR2(50)  NOT NULL,
    DIRECTOR     VARCHAR2(100) NOT NULL,
    RELEASE_YEAR NUMBER(4)     NOT NULL,
    STATUS       VARCHAR2(20)  NOT NULL,
    CONSTRAINT CHK_MOVIES_STATUS CHECK (STATUS IN ('To Watch', 'Watched'))
);

-- 2. Create Sequence for MOVIE_ID
CREATE SEQUENCE MOVIES_SEQ
    START WITH 1
    INCREMENT BY 1
    NOCACHE
    NOCYCLE;

-- 3. Insert Sample Records
INSERT INTO MOVIES (MOVIE_ID, TITLE, GENRE, DIRECTOR, RELEASE_YEAR, STATUS)
VALUES (MOVIES_SEQ.NEXTVAL, 'Inception', 'Sci-Fi', 'Christopher Nolan', 2010, 'Watched');

INSERT INTO MOVIES (MOVIE_ID, TITLE, GENRE, DIRECTOR, RELEASE_YEAR, STATUS)
VALUES (MOVIES_SEQ.NEXTVAL, 'Dune: Part Two', 'Sci-Fi', 'Denis Villeneuve', 2024, 'To Watch');

INSERT INTO MOVIES (MOVIE_ID, TITLE, GENRE, DIRECTOR, RELEASE_YEAR, STATUS)
VALUES (MOVIES_SEQ.NEXTVAL, 'The Godfather', 'Crime', 'Francis Ford Coppola', 1972, 'Watched');

INSERT INTO MOVIES (MOVIE_ID, TITLE, GENRE, DIRECTOR, RELEASE_YEAR, STATUS)
VALUES (MOVIES_SEQ.NEXTVAL, 'Oppenheimer', 'Biography', 'Christopher Nolan', 2023, 'To Watch');

COMMIT;

-- Verify inserted records
SELECT * FROM MOVIES ORDER BY MOVIE_ID;
