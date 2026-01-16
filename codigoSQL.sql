-- codigo adicional sql que siempre uso y eh visto en mi trabajo que es util

CREATE USER coink WITH PASSWORD 'P@ssw0rd1234'

DROP DATABASE IF EXISTS "PruebaTecnicaCoink";

CREATE DATABASE "PruebaTecnicaCoink"
    WITH
    OWNER = coink
    ENCODING = 'UTF8'
    CONNECTION LIMIT = -1;


-- extension full text search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- tablas para paises, departamentos, municipios y usuarios

CREATE TABLE IF NOT EXISTS countries (
    id      SMALLSERIAL PRIMARY KEY,
    name    VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS departments (
    id          SMALLSERIAL PRIMARY KEY,
    country_id  SMALLINT NOT NULL,
    name        VARCHAR(100) NOT NULL,
    CONSTRAINT fk_departments_country
        FOREIGN KEY (country_id)
        REFERENCES countries (id)
        ON DELETE RESTRICT,
    CONSTRAINT uq_department_country
        UNIQUE (country_id, name)
);

CREATE TABLE IF NOT EXISTS municipalities (
    id              SERIAL PRIMARY KEY,
    department_id   SMALLINT NOT NULL,
    name            VARCHAR(100) NOT NULL,
    CONSTRAINT fk_municipalities_department
        FOREIGN KEY (department_id)
        REFERENCES departments (id)
        ON DELETE RESTRICT,
    CONSTRAINT uq_municipality_department
        UNIQUE (department_id, name)
);

CREATE TABLE IF NOT EXISTS users (
    id                  BIGSERIAL PRIMARY KEY,
    full_name           VARCHAR(150) NOT NULL,
    phone               VARCHAR(30) NOT NULL,
    address             TEXT NOT NULL,
    municipality_id     INTEGER NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_users_municipality
        FOREIGN KEY (municipality_id)
        REFERENCES municipalities (id)
        ON DELETE RESTRICT
);


-- indice rapido para busqueda por telefono, municipio o nombre completo del usuario por consulta
-- extension full text seach
CREATE INDEX idx_users_municipality_id ON users(municipality_id);
CREATE INDEX trgm_idx_users_fullname ON users USING gin (full_name gin_trgm_ops);
CREATE INDEX trgm_idx_users_phone ON users USING gin (phone gin_trgm_ops);



-- STORED PROCEDURES 
DROP FUNCTION IF EXISTS get_all_users();
CREATE OR REPLACE FUNCTION get_all_users()
RETURNS TABLE (
    "Id" INT,
    "FullName" TEXT,
    "Phone" TEXT,
    "Address" TEXT,
    "CreatedAt" TIMESTAMPTZ,
    "Score" REAL,
    "MunicipalityJson" TEXT,
    "DepartmentJson" TEXT,
    "CountryJson" TEXT
) 
AS $$
BEGIN
    RETURN QUERY 
    SELECT 
        u."id"::integer,
        u."full_name"::text,
        u."phone"::text,
        u."address"::text,
        u."created_at"::timestamptz,
        0::real,
        json_build_object('id', m.id, 'name', m.name)::text,
        json_build_object('id', d.id, 'name', d.name)::text,
        json_build_object('id', c.id, 'name', c.name)::text
    FROM "users" u
    INNER JOIN "municipalities" m ON u."municipality_id" = m."id"
    INNER JOIN "departments" d ON m."department_id" = d."id"
    INNER JOIN "countries" c ON d."country_id" = c."id";
END;
$$ LANGUAGE plpgsql;


DROP FUNCTION IF EXISTS get_user_by_id(integer);
CREATE OR REPLACE FUNCTION get_user_by_id(_user_id integer)
RETURNS TABLE (
    "Id" INT,
    "FullName" TEXT,
    "Phone" TEXT,
    "Address" TEXT,
    "CreatedAt" TIMESTAMPTZ,
    "Score" REAL,
    "MunicipalityJson" TEXT,
    "DepartmentJson" TEXT,
    "CountryJson" TEXT
) 
AS $$
BEGIN
    RETURN QUERY 
    SELECT 
        u."id"::integer,
        u."full_name"::text,
        u."phone"::text,
        u."address"::text,
        u."created_at"::timestamptz,
        0::real,
        json_build_object('id', m.id, 'name', m.name)::text,
        json_build_object('id', d.id, 'name', d.name)::text,
        json_build_object('id', c.id, 'name', c.name)::text
    FROM "users" u
    INNER JOIN "municipalities" m ON u."municipality_id" = m."id"
    INNER JOIN "departments" d ON m."department_id" = d."id"
    INNER JOIN "countries" c ON d."country_id" = c."id"
    WHERE u."id" = _user_id;
END;
$$ LANGUAGE plpgsql;


DROP FUNCTION IF EXISTS create_user_and_return(text, text, text, integer);
CREATE OR REPLACE FUNCTION create_user_and_return(
    _full_name TEXT,
    _phone TEXT,
    _address TEXT,
    _municipality_id INTEGER
)
RETURNS TABLE (
    "Id" INT,
    "FullName" TEXT,
    "Phone" TEXT,
    "Address" TEXT,
    "CreatedAt" TIMESTAMPTZ,
    "Score" REAL,             
    "MunicipalityJson" TEXT,  
    "DepartmentJson" TEXT,    
    "CountryJson" TEXT       
)
AS $$
DECLARE
    _new_id INTEGER;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM "municipalities" WHERE "id" = _municipality_id) THEN
        RAISE EXCEPTION 'El municipio con ID % no existe.', _municipality_id USING ERRCODE = 'P0001';
    END IF;
    INSERT INTO "users" (
        "full_name", 
        "phone", 
        "address", 
        "municipality_id",
        "created_at"
    )
    VALUES (
        _full_name, 
        _phone,  
        _address, 
        _municipality_id, 
        NOW() 
    )
    RETURNING "id" INTO _new_id;

    RETURN QUERY 
    SELECT 
        u."id"::integer,
        u."full_name"::text,
        u."phone"::text,
        u."address"::text,
        u."created_at"::timestamptz,
        
        0::real as score, 
        json_build_object('id', m.id, 'name', m.name)::text,
        json_build_object('id', d.id, 'name', d.name)::text,
        json_build_object('id', c.id, 'name', c.name)::text

    FROM "users" u
    INNER JOIN "municipalities" m ON u."municipality_id" = m."id"
    INNER JOIN "departments" d ON m."department_id" = d."id"
    INNER JOIN "countries" c ON d."country_id" = c."id"
    WHERE u."id" = _new_id;
END;
$$ LANGUAGE plpgsql;

DROP FUNCTION IF EXISTS update_user_and_return(integer, text, text, text, integer);
CREATE OR REPLACE FUNCTION update_user_and_return(
    _user_id INTEGER,
    _full_name TEXT,
    _phone TEXT,
    _address TEXT,
    _municipality_id INTEGER
)
RETURNS TABLE (
    "Id" INT,
    "FullName" TEXT,
    "Phone" TEXT,
    "Address" TEXT,
    "CreatedAt" TIMESTAMPTZ,
    "Score" REAL,            
    "MunicipalityJson" TEXT,  
    "DepartmentJson" TEXT,    
    "CountryJson" TEXT       
)
AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM "users" WHERE "id" = _user_id) THEN
        RAISE EXCEPTION 'El usuario con ID % no existe.', _user_id USING ERRCODE = 'P0001';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM "municipalities" WHERE "id" = _municipality_id) THEN
        RAISE EXCEPTION 'El municipio con ID % no existe.', _municipality_id USING ERRCODE = 'P0001';
    END IF;

    UPDATE "users"
    SET 
        "full_name" = _full_name,
        "phone" = _phone,
        "address" = _address,
        "municipality_id" = _municipality_id
    WHERE "id" = _user_id;

    RETURN QUERY 
    SELECT 
        u."id"::integer,
        u."full_name"::text,
        u."phone"::text,
        u."address"::text,
        u."created_at"::timestamptz,
        
        0::real as score,

        json_build_object('id', m.id, 'name', m.name)::text,
        json_build_object('id', d.id, 'name', d.name)::text,
        json_build_object('id', c.id, 'name', c.name)::text

    FROM "users" u
    INNER JOIN "municipalities" m ON u."municipality_id" = m."id"
    INNER JOIN "departments" d ON m."department_id" = d."id"
    INNER JOIN "countries" c ON d."country_id" = c."id"
    WHERE u."id" = _user_id;
END;
$$ LANGUAGE plpgsql;


CREATE OR REPLACE PROCEDURE delete_user(_user_id INTEGER)
LANGUAGE plpgsql
AS $$
BEGIN
  
    IF NOT EXISTS (SELECT 1 FROM "users" WHERE "id" = _user_id) THEN
        RAISE EXCEPTION 'El usuario con ID % no existe.', _user_id;
    END IF;

    DELETE FROM "users" WHERE "id" = _user_id;
END;
$$;


DROP FUNCTION IF EXISTS search_users(TEXT, INTEGER, INTEGER, INTEGER, TIMESTAMP, TIMESTAMP);
DROP FUNCTION IF EXISTS search_users(TEXT, INTEGER, INTEGER, INTEGER, TIMESTAMPTZ, TIMESTAMPTZ);
CREATE OR REPLACE FUNCTION search_users(
    _search_term TEXT,
    _country_id INTEGER,      
    _department_id INTEGER,   
    _municipality_id INTEGER,
    _from_date TIMESTAMPTZ,
    _to_date TIMESTAMPTZ
)
RETURNS TABLE (
    "Id" INT,
    "FullName" TEXT,
    "Phone" TEXT,
    "Address" TEXT,
    "CreatedAt" TIMESTAMPTZ,
    "Score" REAL,
    "MunicipalityJson" TEXT,
    "DepartmentJson" TEXT,  
    "CountryJson" TEXT      
)
AS $$
BEGIN
    RETURN QUERY 
    SELECT 
        u."id"::integer,
        u."full_name"::text,
        u."phone"::text,
        u."address"::text,
        u."created_at"::timestamptz,
        
        CASE 
            WHEN _search_term IS NULL OR _search_term = '' THEN 0::real
            ELSE GREATEST(
                SIMILARITY(u."full_name", _search_term),
                SIMILARITY(m."name", _search_term),
                SIMILARITY(d."name", _search_term),
                SIMILARITY(c."name", _search_term),
                CASE WHEN u."phone" ILIKE '%' || _search_term || '%' THEN 1.0 ELSE 0.0 END
            )::real 
        END as score,

        json_build_object('id', m.id, 'name', m.name)::text as "MunicipalityJson",
        json_build_object('id', d.id, 'name', d.name)::text as "DepartmentJson",
        json_build_object('id', c.id, 'name', c.name)::text as "CountryJson"

    FROM "users" u
    INNER JOIN "municipalities" m ON u."municipality_id" = m."id"
    INNER JOIN "departments" d ON m."department_id" = d."id"
    INNER JOIN "countries" c ON d."country_id" = c."id"
    WHERE 
        (
            _search_term IS NULL OR _search_term = '' 
            OR (
                SIMILARITY(u."full_name", _search_term) > 0.1
                OR u."phone" ILIKE '%' || _search_term || '%'
                OR m."name" ILIKE '%' || _search_term || '%'
                OR d."name" ILIKE '%' || _search_term || '%'
                OR c."name" ILIKE '%' || _search_term || '%'
            )
        )
        AND (_country_id IS NULL OR c."id" = _country_id)
        AND (_department_id IS NULL OR d."id" = _department_id)
        AND (_municipality_id IS NULL OR u."municipality_id" = _municipality_id)
        AND (_from_date IS NULL OR u."created_at" >= _from_date)
        AND (_to_date IS NULL OR u."created_at" <= _to_date)
        
    ORDER BY 
        score DESC, u."created_at" DESC;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION sp_get_locations(
    _type VARCHAR,
    _parent_id INT DEFAULT NULL
)
RETURNS TABLE (
    "Id" INT,
    "Name" TEXT
) AS $$
BEGIN
    IF _type = 'country' THEN
        RETURN QUERY 
        SELECT id::integer, name::text
        FROM countries 
        ORDER BY name;

    ELSIF _type = 'department' THEN
        RETURN QUERY 
        SELECT id::integer, name::text
        FROM departments 
        WHERE country_id = _parent_id
        ORDER BY name;

    ELSIF _type = 'municipality' THEN
        RETURN QUERY 
        SELECT id::integer, name::text
        FROM municipalities 
        WHERE department_id = _parent_id
        ORDER BY name;
    END IF;
END;
$$ LANGUAGE plpgsql;
CREATE OR REPLACE FUNCTION sp_get_detail_location(
    _type VARCHAR,
    _id INT
)
RETURNS TABLE (
    "Id" INT, 
    "Name" TEXT
) AS $$
BEGIN
    IF _type = 'country' THEN
        RETURN QUERY 
        SELECT id::integer, name::text 
        FROM countries 
        WHERE id = _id;

    ELSIF _type = 'department' THEN
        RETURN QUERY 
        SELECT id::integer, name::text 
        FROM departments 
        WHERE id = _id;

    ELSIF _type = 'municipality' THEN
        RETURN QUERY 
        SELECT id::integer, name::text 
        FROM municipalities 
        WHERE id = _id;
    END IF;
END;
$$ LANGUAGE plpgsql;