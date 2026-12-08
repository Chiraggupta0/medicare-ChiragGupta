--
-- PostgreSQL database dump
--

-- Dumped from database version 17.5
-- Dumped by pg_dump version 17.5

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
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
-- Name: appointments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.appointments (
    id bigint NOT NULL,
    patient_id bigint NOT NULL,
    doctor_id bigint NOT NULL,
    appointment_date date NOT NULL,
    slot_time time without time zone NOT NULL,
    reason text,
    status character varying(20) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT appointments_status_check CHECK (((status)::text = ANY ((ARRAY['CONFIRMED'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying, 'NO_SHOW'::character varying])::text[])))
);


ALTER TABLE public.appointments OWNER TO postgres;

--
-- Name: appointments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.appointments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.appointments_id_seq OWNER TO postgres;

--
-- Name: appointments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.appointments_id_seq OWNED BY public.appointments.id;


--
-- Name: doctors; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.doctors (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    specialization character varying(100) NOT NULL,
    qualifications character varying(255) NOT NULL,
    experience_years integer NOT NULL,
    consultation_fee numeric(10,2) NOT NULL,
    rating numeric(3,2) DEFAULT 4.50 NOT NULL,
    bio text,
    timings text NOT NULL,
    is_available boolean DEFAULT true NOT NULL,
    CONSTRAINT doctors_consultation_fee_check CHECK ((consultation_fee >= (0)::numeric)),
    CONSTRAINT doctors_experience_years_check CHECK ((experience_years >= 0)),
    CONSTRAINT doctors_rating_check CHECK (((rating >= (0)::numeric) AND (rating <= (5)::numeric)))
);


ALTER TABLE public.doctors OWNER TO postgres;

--
-- Name: doctors_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.doctors_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.doctors_id_seq OWNER TO postgres;

--
-- Name: doctors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.doctors_id_seq OWNED BY public.doctors.id;


--
-- Name: lab_bookings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lab_bookings (
    id bigint NOT NULL,
    patient_id bigint NOT NULL,
    lab_test_id bigint NOT NULL,
    doctor_id bigint,
    appointment_id bigint,
    booking_date date NOT NULL,
    status character varying(30) NOT NULL,
    report_url text,
    report_summary text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT lab_bookings_status_check CHECK (((status)::text = ANY ((ARRAY['BOOKED'::character varying, 'SAMPLE_COLLECTED'::character varying, 'REPORT_READY'::character varying])::text[])))
);


ALTER TABLE public.lab_bookings OWNER TO postgres;

--
-- Name: lab_bookings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lab_bookings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.lab_bookings_id_seq OWNER TO postgres;

--
-- Name: lab_bookings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lab_bookings_id_seq OWNED BY public.lab_bookings.id;


--
-- Name: lab_tests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lab_tests (
    id bigint NOT NULL,
    name character varying(150) NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    turnaround_hours integer NOT NULL,
    CONSTRAINT lab_tests_price_check CHECK ((price >= (0)::numeric)),
    CONSTRAINT lab_tests_turnaround_hours_check CHECK ((turnaround_hours >= 1))
);


ALTER TABLE public.lab_tests OWNER TO postgres;

--
-- Name: lab_tests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lab_tests_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.lab_tests_id_seq OWNER TO postgres;

--
-- Name: lab_tests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lab_tests_id_seq OWNED BY public.lab_tests.id;


--
-- Name: medicines; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.medicines (
    id bigint NOT NULL,
    name character varying(150) NOT NULL,
    category character varying(100) NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    stock integer NOT NULL,
    expiry_date date NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    CONSTRAINT medicines_price_check CHECK ((price >= (0)::numeric)),
    CONSTRAINT medicines_stock_check CHECK ((stock >= 0))
);


ALTER TABLE public.medicines OWNER TO postgres;

--
-- Name: medicines_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.medicines_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.medicines_id_seq OWNER TO postgres;

--
-- Name: medicines_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.medicines_id_seq OWNED BY public.medicines.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_items (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    medicine_id bigint NOT NULL,
    qty integer NOT NULL,
    price numeric(10,2) NOT NULL,
    CONSTRAINT order_items_price_check CHECK ((price >= (0)::numeric)),
    CONSTRAINT order_items_qty_check CHECK ((qty >= 1))
);


ALTER TABLE public.order_items OWNER TO postgres;

--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.order_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.order_items_id_seq OWNER TO postgres;

--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id bigint NOT NULL,
    patient_id bigint NOT NULL,
    prescription_id bigint,
    total_amount numeric(10,2) NOT NULL,
    status character varying(20) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT orders_status_check CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'DELIVERED'::character varying, 'CANCELLED'::character varying])::text[]))),
    CONSTRAINT orders_total_amount_check CHECK ((total_amount >= (0)::numeric))
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.orders_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.orders_id_seq OWNER TO postgres;

--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: patients; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.patients (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    age integer,
    gender character varying(20),
    blood_group character varying(10),
    address text,
    allergies text,
    emergency_contact character varying(30),
    CONSTRAINT patients_age_check CHECK (((age >= 0) AND (age <= 150)))
);


ALTER TABLE public.patients OWNER TO postgres;

--
-- Name: patients_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.patients_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.patients_id_seq OWNER TO postgres;

--
-- Name: patients_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.patients_id_seq OWNED BY public.patients.id;


--
-- Name: prescription_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.prescription_items (
    id bigint NOT NULL,
    prescription_id bigint NOT NULL,
    medicine_id bigint NOT NULL,
    dose character varying(80) NOT NULL,
    frequency character varying(80) NOT NULL,
    duration character varying(80) NOT NULL,
    quantity integer NOT NULL,
    is_deleted boolean DEFAULT false NOT NULL,
    CONSTRAINT prescription_items_quantity_check CHECK ((quantity >= 1))
);


ALTER TABLE public.prescription_items OWNER TO postgres;

--
-- Name: prescription_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.prescription_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.prescription_items_id_seq OWNER TO postgres;

--
-- Name: prescription_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.prescription_items_id_seq OWNED BY public.prescription_items.id;


--
-- Name: prescriptions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.prescriptions (
    id bigint NOT NULL,
    appointment_id bigint NOT NULL,
    doctor_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.prescriptions OWNER TO postgres;

--
-- Name: prescriptions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.prescriptions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.prescriptions_id_seq OWNER TO postgres;

--
-- Name: prescriptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.prescriptions_id_seq OWNED BY public.prescriptions.id;


--
-- Name: reviews; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reviews (
    id bigint NOT NULL,
    doctor_id bigint NOT NULL,
    patient_id bigint NOT NULL,
    appointment_id bigint,
    rating integer NOT NULL,
    comment text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT reviews_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


ALTER TABLE public.reviews OWNER TO postgres;

--
-- Name: reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.reviews_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.reviews_id_seq OWNER TO postgres;

--
-- Name: reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.reviews_id_seq OWNED BY public.reviews.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    name character varying(120) NOT NULL,
    email character varying(150) NOT NULL,
    password_hash character varying(255) NOT NULL,
    phone character varying(20),
    role character varying(20) NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['ADMIN'::character varying, 'DOCTOR'::character varying, 'PATIENT'::character varying, 'PHARMACIST'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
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
-- Name: appointments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments ALTER COLUMN id SET DEFAULT nextval('public.appointments_id_seq'::regclass);


--
-- Name: doctors id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors ALTER COLUMN id SET DEFAULT nextval('public.doctors_id_seq'::regclass);


--
-- Name: lab_bookings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_bookings ALTER COLUMN id SET DEFAULT nextval('public.lab_bookings_id_seq'::regclass);


--
-- Name: lab_tests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_tests ALTER COLUMN id SET DEFAULT nextval('public.lab_tests_id_seq'::regclass);


--
-- Name: medicines id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medicines ALTER COLUMN id SET DEFAULT nextval('public.medicines_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: patients id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients ALTER COLUMN id SET DEFAULT nextval('public.patients_id_seq'::regclass);


--
-- Name: prescription_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescription_items ALTER COLUMN id SET DEFAULT nextval('public.prescription_items_id_seq'::regclass);


--
-- Name: prescriptions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions ALTER COLUMN id SET DEFAULT nextval('public.prescriptions_id_seq'::regclass);


--
-- Name: reviews id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews ALTER COLUMN id SET DEFAULT nextval('public.reviews_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.appointments (id, patient_id, doctor_id, appointment_date, slot_time, reason, status, created_at) FROM stdin;
1	1	1	2026-12-03	10:00:00	Chest tightness & BP review	COMPLETED	2026-12-08 23:38:50.463367
2	1	5	2026-12-05	11:30:00	Fever & seasonal cold	COMPLETED	2026-12-08 23:38:50.463367
3	2	2	2026-12-04	14:00:00	Skin allergy rash	COMPLETED	2026-12-08 23:38:50.463367
4	3	4	2026-12-06	10:30:00	Right knee pain	COMPLETED	2026-12-08 23:38:50.463367
5	4	3	2026-12-07	15:00:00	Pediatric wellness follow-up	CANCELLED	2026-12-08 23:38:50.463367
6	5	6	2026-12-07	16:00:00	Recurring migraine headaches	COMPLETED	2026-12-08 23:38:50.463367
7	2	1	2026-12-08	10:00:00	Annual cardiac checkup	CONFIRMED	2026-12-08 23:38:50.463367
8	3	1	2026-12-08	10:30:00	Blood pressure monitoring	CONFIRMED	2026-12-08 23:38:50.463367
9	4	1	2026-12-08	11:00:00	Palpitations & fatigue	CONFIRMED	2026-12-08 23:38:50.463367
10	5	1	2026-12-08	11:30:00	ECG & lipid review	CONFIRMED	2026-12-08 23:38:50.463367
11	1	5	2026-12-08	14:00:00	Follow-up consultation	CONFIRMED	2026-12-08 23:38:50.463367
12	2	4	2026-12-08	15:30:00	Lower back stiffness	NO_SHOW	2026-12-08 23:38:50.463367
13	1	1	2026-12-10	11:00:00	Cardiology follow-up & echo review	CONFIRMED	2026-12-08 23:38:50.463367
14	3	6	2026-12-10	12:00:00	Neuropathy consultation	CONFIRMED	2026-12-08 23:38:50.463367
\.


--
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.doctors (id, user_id, specialization, qualifications, experience_years, consultation_fee, rating, bio, timings, is_available) FROM stdin;
1	3	Cardiologist	MBBS, MD (Cardiology), DM	14	800.00	4.90	Senior Interventional Cardiologist specializing in preventive cardiology, hypertension, and heart failure management.	{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"09:00","endTime":"17:00","slotMinutes":30}	t
2	4	Dermatologist	MBBS, MD (Dermatology)	9	600.00	4.70	Clinical and cosmetic dermatologist treating eczema, acne, skin allergies, and hair disorders.	{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"10:00","endTime":"18:00","slotMinutes":30}	t
3	5	Pediatrician	MBBS, MD (Pediatrics)	12	700.00	4.80	Child health specialist focused on pediatric nutrition, immunizations, and adolescent care.	{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"09:00","endTime":"17:00","slotMinutes":30}	t
4	6	Orthopedic	MBBS, MS (Orthopedics)	11	900.00	4.60	Joint replacement and sports injury specialist with expertise in arthroscopy and spine care.	{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"10:00","endTime":"18:00","slotMinutes":30}	t
5	7	General Physician	MBBS, DNB (General Medicine)	7	500.00	4.80	Primary care physician for fever, viral infections, diabetes, thyroid, and preventive health checkups.	{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"09:00","endTime":"17:00","slotMinutes":30}	t
6	8	Neurologist	MBBS, DM (Neurology)	15	1000.00	4.90	Consultant Neurologist treating migraines, epilepsy, stroke recovery, and peripheral neuropathy.	{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"10:00","endTime":"18:00","slotMinutes":30}	t
\.


--
-- Data for Name: lab_bookings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lab_bookings (id, patient_id, lab_test_id, doctor_id, appointment_id, booking_date, status, report_url, report_summary, created_at) FROM stdin;
1	1	2	1	1	2026-12-04	REPORT_READY	/api/lab-bookings/1/report	Total Cholesterol: 178 mg/dL (Normal), LDL: 102 mg/dL, HDL: 52 mg/dL, Triglycerides: 120 mg/dL.	2026-12-08 23:38:50.58309
2	1	1	5	2	2026-12-06	SAMPLE_COLLECTED	\N	\N	2026-12-08 23:38:50.58309
3	1	5	\N	\N	2026-12-08	BOOKED	\N	\N	2026-12-08 23:38:50.58309
4	5	3	6	6	2026-12-07	REPORT_READY	/api/lab-bookings/4/report	HbA1c: 5.9% (Pre-diabetic borderline). Recommended lifestyle modification.	2026-12-08 23:38:50.58309
\.


--
-- Data for Name: lab_tests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lab_tests (id, name, description, price, turnaround_hours) FROM stdin;
1	Complete Blood Count (CBC)	Hemoglobin, WBC, RBC, Platelets count	450.00	6
2	Lipid Profile	Total cholesterol, HDL, LDL, Triglycerides	850.00	12
3	HbA1c (Glycated Hemoglobin)	3-month average blood glucose	600.00	8
4	Liver Function Test (LFT)	Bilirubin, SGOT, SGPT, Alkaline Phosphatase	750.00	12
5	Thyroid Profile (T3, T4, TSH)	Complete thyroid hormone panel	700.00	12
6	Vitamin D (25-OH)	Serum 25-hydroxy vitamin D test	1200.00	24
7	Kidney Function Test (KFT)	Creatinine, Urea, Uric acid, Electrolytes	800.00	12
\.


--
-- Data for Name: medicines; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.medicines (id, name, category, description, price, stock, expiry_date, is_active) FROM stdin;
1	Paracetamol 650mg	Analgesic	Fever & mild pain relief	32.00	120	2028-12-08	t
2	Cetirizine 10mg	Antihistamine	Allergy & cold relief	18.00	45	2027-12-08	t
3	Azithromycin 250mg	Antibiotic	Macrolide antibiotic (Out of stock demo)	145.00	0	2027-12-08	t
4	Vitamin C 500mg	Supplement	Immunity chewable tablets (Low stock demo)	85.00	8	2027-12-08	t
5	Omeprazole 20mg	Gastro	Acidity & GERD capsule	55.00	60	2028-12-08	t
6	Amoxicillin 500mg	Antibiotic	Broad-spectrum antibiotic	110.00	34	2027-12-08	t
7	Metformin 500mg	Diabetes	Blood sugar control	48.00	90	2028-12-08	t
8	Atorvastatin 10mg	Cardiac	Cholesterol management	95.00	50	2028-12-08	t
9	Amlodipine 5mg	Cardiac	Blood pressure regulation	62.00	75	2027-12-08	t
10	Ibuprofen 400mg	Analgesic	Anti-inflammatory pain reliever	40.00	80	2028-12-08	t
11	Pantoprazole 40mg	Gastro	Proton pump inhibitor	78.00	64	2027-12-08	t
12	Montelukast 10mg	Respiratory	Asthma & allergic rhinitis	130.00	28	2027-12-08	t
13	Dolo 650mg	Analgesic	Antipyretic tablet	30.00	150	2028-12-08	t
14	Calcium + Vitamin D3	Supplement	Bone strength supplement	160.00	7	2027-12-08	t
15	Ecosprin 75mg	Cardiac	Low-dose antiplatelet	22.00	110	2028-12-08	t
16	Old Cough Syrup 100ml	Respiratory	Expired batch warning sample	90.00	12	2026-11-23	t
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_items (id, order_id, medicine_id, qty, price) FROM stdin;
1	1	8	10	95.00
2	1	9	10	62.00
3	2	1	2	32.00
4	2	13	2	30.00
5	3	5	3	55.00
6	3	7	4	48.00
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, patient_id, prescription_id, total_amount, status, created_at) FROM stdin;
1	1	1	1570.00	DELIVERED	2026-12-08 23:38:50.539572
2	1	\N	124.00	PENDING	2026-12-08 23:38:50.539572
3	2	\N	357.00	DELIVERED	2026-12-08 23:38:50.539572
\.


--
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.patients (id, user_id, age, gender, blood_group, address, allergies, emergency_contact) FROM stdin;
1	9	28	Female	B+	14 MG Road, Bengaluru	Penicillin	9876599001
2	10	34	Male	O+	22 Indiranagar, Bengaluru	None	9876599002
3	11	42	Male	A+	8 Koramangala, Bengaluru	Sulfa drugs	9876599003
4	12	25	Female	AB+	55 Jubilee Hills, Hyderabad	Dust mites	9876599004
5	13	51	Male	O-	19 Bandra West, Mumbai	Aspirin	9876599005
\.


--
-- Data for Name: prescription_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.prescription_items (id, prescription_id, medicine_id, dose, frequency, duration, quantity, is_deleted) FROM stdin;
1	1	8	1 tab	Once at night	30 days	30	f
2	1	9	1 tab	Once daily morning	30 days	30	f
3	1	15	1 tab	After lunch	30 days	30	f
4	2	1	1 tab	Twice daily after food	5 days	10	f
5	2	2	1 tab	Once at night	5 days	5	f
6	2	4	1 tab	Once daily	10 days	10	f
7	3	2	1 tab	At bedtime	7 days	7	f
8	3	12	1 tab	Once daily	7 days	7	f
9	4	10	1 tab	Twice daily after meals	5 days	10	f
10	4	11	1 tab	Before breakfast	5 days	5	f
11	4	14	1 tab	Once daily	15 days	15	f
\.


--
-- Data for Name: prescriptions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.prescriptions (id, appointment_id, doctor_id, patient_id, notes, created_at) FROM stdin;
1	1	1	1	Monitor blood pressure daily. Reduce salt intake and walk 30 mins daily.	2026-12-08 23:38:50.497161
2	2	5	1	Drink warm fluids, take rest, review if fever persists beyond 3 days.	2026-12-08 23:38:50.497161
3	3	2	2	Avoid harsh soaps; apply prescribed moisturizer twice daily.	2026-12-08 23:38:50.497161
4	4	4	3	Apply warm compress; avoid heavy lifting for 2 weeks.	2026-12-08 23:38:50.497161
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reviews (id, doctor_id, patient_id, appointment_id, rating, comment, created_at) FROM stdin;
1	1	1	1	5	Dr. Rao explained my ECG and blood pressure plan very clearly. Highly recommended!	2026-12-08 23:38:50.616773
2	5	1	2	5	Very attentive and kind. Fever resolved in 2 days.	2026-12-08 23:38:50.616773
3	2	2	3	5	Quick diagnosis and effective prescription for my skin allergy.	2026-12-08 23:38:50.616773
4	4	3	4	4	Detailed orthopedic evaluation and helpful physiotherapy guidance.	2026-12-08 23:38:50.616773
5	6	5	6	5	Thorough neurological checkup and migraine prevention plan.	2026-12-08 23:38:50.616773
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, name, email, password_hash, phone, role, is_active, created_at, updated_at) FROM stdin;
1	Hospital Admin	admin@medicare.in	$2a$10$HDHvO.H.fEK3peoQuZgGpeTRtBiU/OY53P5ypiSE7q7BKGcN4.wUy	9876500001	ADMIN	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
2	Rohan Verma (Pharmacist)	pharma@medicare.in	$2a$10$d3yQW4cMds8UxGrYkNTeO.F4n3FA3UMrDSpyy.9FSOxqzlfx1QMqm	9876500002	PHARMACIST	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
3	Dr. Ananya Rao	dr.rao@medicare.in	$2a$10$r/YreIdJ.Vvr8bW8yhq1seA3F3b.ma1DFjiCMl.C9dhblqBAe/FGC	9876510001	DOCTOR	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
4	Dr. Vikram Khan	dr.khan@medicare.in	$2a$10$r/YreIdJ.Vvr8bW8yhq1seA3F3b.ma1DFjiCMl.C9dhblqBAe/FGC	9876510002	DOCTOR	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
5	Dr. Meera Iyer	dr.iyer@medicare.in	$2a$10$r/YreIdJ.Vvr8bW8yhq1seA3F3b.ma1DFjiCMl.C9dhblqBAe/FGC	9876510003	DOCTOR	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
6	Dr. Arjun Nair	dr.nair@medicare.in	$2a$10$r/YreIdJ.Vvr8bW8yhq1seA3F3b.ma1DFjiCMl.C9dhblqBAe/FGC	9876510004	DOCTOR	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
7	Dr. Kavya Shah	dr.shah@medicare.in	$2a$10$r/YreIdJ.Vvr8bW8yhq1seA3F3b.ma1DFjiCMl.C9dhblqBAe/FGC	9876510005	DOCTOR	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
8	Dr. Rohit Das	dr.das@medicare.in	$2a$10$r/YreIdJ.Vvr8bW8yhq1seA3F3b.ma1DFjiCMl.C9dhblqBAe/FGC	9876510006	DOCTOR	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
9	Priya Patel	priya@medicare.in	$2a$10$y41jG.N4fUH0gGEptlQgvus5sGReqfL4JQUY3oU.0IoDzbFNNBgTC	9876520001	PATIENT	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
10	Aarav Sharma	aarav@medicare.in	$2a$10$y41jG.N4fUH0gGEptlQgvus5sGReqfL4JQUY3oU.0IoDzbFNNBgTC	9876520002	PATIENT	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
11	Rohan Mehta	rohan@medicare.in	$2a$10$y41jG.N4fUH0gGEptlQgvus5sGReqfL4JQUY3oU.0IoDzbFNNBgTC	9876520003	PATIENT	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
12	Sneha Reddy	sneha@medicare.in	$2a$10$y41jG.N4fUH0gGEptlQgvus5sGReqfL4JQUY3oU.0IoDzbFNNBgTC	9876520004	PATIENT	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
13	Kabir Joshi	kabir@medicare.in	$2a$10$y41jG.N4fUH0gGEptlQgvus5sGReqfL4JQUY3oU.0IoDzbFNNBgTC	9876520005	PATIENT	t	2026-12-08 23:38:50.241942	2026-12-08 23:38:50.241942
\.


--
-- Name: appointments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.appointments_id_seq', 14, true);


--
-- Name: doctors_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.doctors_id_seq', 6, true);


--
-- Name: lab_bookings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.lab_bookings_id_seq', 4, true);


--
-- Name: lab_tests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.lab_tests_id_seq', 7, true);


--
-- Name: medicines_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.medicines_id_seq', 16, true);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_items_id_seq', 6, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.orders_id_seq', 3, true);


--
-- Name: patients_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.patients_id_seq', 5, true);


--
-- Name: prescription_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.prescription_items_id_seq', 11, true);


--
-- Name: prescriptions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.prescriptions_id_seq', 4, true);


--
-- Name: reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reviews_id_seq', 5, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 13, true);


--
-- Name: appointments appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_user_id_key UNIQUE (user_id);


--
-- Name: lab_bookings lab_bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_pkey PRIMARY KEY (id);


--
-- Name: lab_tests lab_tests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_tests
    ADD CONSTRAINT lab_tests_pkey PRIMARY KEY (id);


--
-- Name: medicines medicines_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medicines
    ADD CONSTRAINT medicines_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: patients patients_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_pkey PRIMARY KEY (id);


--
-- Name: patients patients_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_user_id_key UNIQUE (user_id);


--
-- Name: prescription_items prescription_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_pkey PRIMARY KEY (id);


--
-- Name: prescriptions prescriptions_appointment_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_appointment_id_key UNIQUE (appointment_id);


--
-- Name: prescriptions prescriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_pkey PRIMARY KEY (id);


--
-- Name: reviews reviews_appointment_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_appointment_id_key UNIQUE (appointment_id);


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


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
-- Name: idx_appointments_doctor_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_appointments_doctor_date ON public.appointments USING btree (doctor_id, appointment_date);


--
-- Name: idx_appointments_patient_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_appointments_patient_date ON public.appointments USING btree (patient_id, appointment_date);


--
-- Name: idx_doctors_available; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_doctors_available ON public.doctors USING btree (is_available);


--
-- Name: idx_doctors_specialization; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_doctors_specialization ON public.doctors USING btree (specialization);


--
-- Name: idx_lab_bookings_patient; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_lab_bookings_patient ON public.lab_bookings USING btree (patient_id);


--
-- Name: idx_lab_bookings_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_lab_bookings_status ON public.lab_bookings USING btree (status);


--
-- Name: idx_medicines_category; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_medicines_category ON public.medicines USING btree (category);


--
-- Name: idx_medicines_name_lower; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_medicines_name_lower ON public.medicines USING btree (lower((name)::text));


--
-- Name: idx_order_items_order; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_order_items_order ON public.order_items USING btree (order_id);


--
-- Name: idx_orders_patient; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_patient ON public.orders USING btree (patient_id);


--
-- Name: idx_orders_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_status ON public.orders USING btree (status);


--
-- Name: idx_prescription_items_rx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_prescription_items_rx ON public.prescription_items USING btree (prescription_id);


--
-- Name: idx_prescriptions_doctor; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_prescriptions_doctor ON public.prescriptions USING btree (doctor_id);


--
-- Name: idx_prescriptions_patient; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_prescriptions_patient ON public.prescriptions USING btree (patient_id);


--
-- Name: idx_reviews_doctor; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reviews_doctor ON public.reviews USING btree (doctor_id);


--
-- Name: idx_users_email_lower; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_email_lower ON public.users USING btree (lower((email)::text));


--
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- Name: uq_appointments_doctor_date_slot; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_appointments_doctor_date_slot ON public.appointments USING btree (doctor_id, appointment_date, slot_time) WHERE ((status)::text <> 'CANCELLED'::text);


--
-- Name: appointments appointments_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id);


--
-- Name: appointments appointments_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: doctors doctors_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: lab_bookings lab_bookings_appointment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_appointment_id_fkey FOREIGN KEY (appointment_id) REFERENCES public.appointments(id);


--
-- Name: lab_bookings lab_bookings_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id);


--
-- Name: lab_bookings lab_bookings_lab_test_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_lab_test_id_fkey FOREIGN KEY (lab_test_id) REFERENCES public.lab_tests(id);


--
-- Name: lab_bookings lab_bookings_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: order_items order_items_medicine_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_medicine_id_fkey FOREIGN KEY (medicine_id) REFERENCES public.medicines(id);


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: orders orders_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: orders orders_prescription_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_prescription_id_fkey FOREIGN KEY (prescription_id) REFERENCES public.prescriptions(id);


--
-- Name: patients patients_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: prescription_items prescription_items_medicine_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_medicine_id_fkey FOREIGN KEY (medicine_id) REFERENCES public.medicines(id);


--
-- Name: prescription_items prescription_items_prescription_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_prescription_id_fkey FOREIGN KEY (prescription_id) REFERENCES public.prescriptions(id) ON DELETE CASCADE;


--
-- Name: prescriptions prescriptions_appointment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_appointment_id_fkey FOREIGN KEY (appointment_id) REFERENCES public.appointments(id);


--
-- Name: prescriptions prescriptions_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id);


--
-- Name: prescriptions prescriptions_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: reviews reviews_appointment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_appointment_id_fkey FOREIGN KEY (appointment_id) REFERENCES public.appointments(id);


--
-- Name: reviews reviews_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id);


--
-- Name: reviews reviews_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- PostgreSQL database dump complete
--

