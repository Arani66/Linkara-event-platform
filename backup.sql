--
-- PostgreSQL database dump
--

\restrict HEz1Jt4dF58reHr7t89Ple2wfYkKzw6kU79ZljuRqJxncOf6hZJPWTO3aH5lhZ5

-- Dumped from database version 15.15 (Debian 15.15-1.pgdg13+1)
-- Dumped by pg_dump version 16.11 (Ubuntu 16.11-0ubuntu0.24.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: approval_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.approval_requests (
    id integer NOT NULL,
    user_id integer,
    requested_role text NOT NULL,
    company_name text,
    club_name text,
    proof_of_community text,
    psychographic jsonb,
    interests jsonb,
    status text DEFAULT 'pending'::text,
    created_at timestamp with time zone DEFAULT now(),
    reviewed_at timestamp with time zone,
    reviewed_by integer,
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.approval_requests OWNER TO postgres;

--
-- Name: approval_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.approval_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.approval_requests_id_seq OWNER TO postgres;

--
-- Name: approval_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.approval_requests_id_seq OWNED BY public.approval_requests.id;


--
-- Name: communities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.communities (
    id integer NOT NULL,
    name text NOT NULL,
    description text,
    logo_url text,
    admin_id integer NOT NULL,
    member_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.communities OWNER TO postgres;

--
-- Name: communities_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.communities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.communities_id_seq OWNER TO postgres;

--
-- Name: communities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.communities_id_seq OWNED BY public.communities.id;


--
-- Name: event_cards; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_cards (
    id integer NOT NULL,
    title text NOT NULL,
    description text,
    category text,
    location text,
    event_date date,
    event_time text,
    image_url text,
    club_name text,
    user_id integer,
    is_hidden boolean DEFAULT false,
    is_deleted boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.event_cards OWNER TO postgres;

--
-- Name: event_cards_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.event_cards_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.event_cards_id_seq OWNER TO postgres;

--
-- Name: event_cards_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.event_cards_id_seq OWNED BY public.event_cards.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    first_name text,
    full_name text,
    role text,
    company_name text,
    club_name text,
    proof_of_community text,
    psychographic jsonb,
    interests jsonb,
    is_admin boolean DEFAULT false,
    is_approved boolean DEFAULT false,
    community_id integer,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: approval_requests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_requests ALTER COLUMN id SET DEFAULT nextval('public.approval_requests_id_seq'::regclass);


--
-- Name: communities id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.communities ALTER COLUMN id SET DEFAULT nextval('public.communities_id_seq'::regclass);


--
-- Name: event_cards id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_cards ALTER COLUMN id SET DEFAULT nextval('public.event_cards_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: approval_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approval_requests (id, user_id, requested_role, company_name, club_name, proof_of_community, psychographic, interests, status, created_at, reviewed_at, reviewed_by, updated_at) FROM stdin;
1	3	community_admin	\N	Tech Community Club	Community registration certificate #12345	\N	\N	pending	2026-02-12 06:59:23.594421+00	\N	\N	2026-02-12 06:59:23.594421+00
2	4	sponsor	TechCorp Inc.	\N	Business registration document	\N	\N	pending	2026-02-12 06:59:23.59566+00	\N	\N	2026-02-12 06:59:23.59566+00
\.


--
-- Data for Name: communities; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.communities (id, name, description, logo_url, admin_id, member_count, created_at, updated_at) FROM stdin;
1	IEEE Student Branch	Technology and innovation community	\N	2	2	2026-02-12 06:59:23.590701+00	2026-02-12 06:59:23.590701+00
\.


--
-- Data for Name: event_cards; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_cards (id, title, description, category, location, event_date, event_time, image_url, club_name, user_id, is_hidden, is_deleted, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, password_hash, first_name, full_name, role, company_name, club_name, proof_of_community, psychographic, interests, is_admin, is_approved, community_id, created_at, updated_at) FROM stdin;
1	nimsararavindu123@gmail.com	$2b$10$kThXe3wiON9efcRX4U8dEOovY4dbKHx3OBt3Q10JVtlELRXt1ww6q	Main Admin	Main Admin	platform_admin	\N	\N	\N	\N	\N	t	t	\N	2026-02-12 06:59:23.588075+00	2026-02-12 06:59:23.588075+00
2	testadmin@example.com	$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK	Test Admin	Test Admin	community_admin	\N	IEEE Student Branch	\N	\N	\N	f	t	1	2026-02-12 06:59:23.590119+00	2026-02-12 06:59:23.590119+00
3	communityadmin1@example.com	$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK	John	John Smith	\N	\N	Tech Community Club	Community registration certificate #12345	\N	\N	f	f	\N	2026-02-12 06:59:23.593093+00	2026-02-12 06:59:23.593093+00
4	sponsor1@example.com	$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK	Sarah	Sarah Johnson	\N	TechCorp Inc.	\N	\N	\N	\N	f	f	\N	2026-02-12 06:59:23.593663+00	2026-02-12 06:59:23.593663+00
5	sponsor2@example.com	$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK	Green	Green Earth Sponsor	sponsor	Green Earth Inc.	\N	\N	\N	\N	f	t	\N	2026-02-12 06:59:23.596614+00	2026-02-12 06:59:23.596614+00
6	volunteer1@example.com	$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK	Alice	Alice Chen	volunteer	\N	\N	\N	\N	\N	f	t	\N	2026-02-12 06:59:23.598269+00	2026-02-12 06:59:23.598269+00
7	volunteer2@example.com	$2b$10$wJ6JpKYkRQdSqwc.D8SKdelKhRpQLawFq3i0i/ZLDByohcFN51PLK	Bob	Bob Martinez	volunteer	\N	\N	\N	\N	\N	f	t	\N	2026-02-12 06:59:23.598269+00	2026-02-12 06:59:23.598269+00
\.


--
-- Name: approval_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.approval_requests_id_seq', 2, true);


--
-- Name: communities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.communities_id_seq', 1, true);


--
-- Name: event_cards_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.event_cards_id_seq', 1, false);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 7, true);


--
-- Name: approval_requests approval_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_requests
    ADD CONSTRAINT approval_requests_pkey PRIMARY KEY (id);


--
-- Name: communities communities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.communities
    ADD CONSTRAINT communities_pkey PRIMARY KEY (id);


--
-- Name: event_cards event_cards_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_cards
    ADD CONSTRAINT event_cards_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_communities_admin; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_communities_admin ON public.communities USING btree (admin_id);


--
-- Name: idx_users_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_email ON public.users USING btree (email);


--
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- Name: approval_requests approval_requests_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_requests
    ADD CONSTRAINT approval_requests_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES public.users(id);


--
-- Name: approval_requests approval_requests_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_requests
    ADD CONSTRAINT approval_requests_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: communities communities_admin_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.communities
    ADD CONSTRAINT communities_admin_id_fkey FOREIGN KEY (admin_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: event_cards event_cards_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_cards
    ADD CONSTRAINT event_cards_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict HEz1Jt4dF58reHr7t89Ple2wfYkKzw6kU79ZljuRqJxncOf6hZJPWTO3aH5lhZ5

