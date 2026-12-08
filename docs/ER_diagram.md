# MediCare Database ER Diagram

```mermaid
erDiagram
    users ||--o| doctors : "1-to-1 profile"
    users ||--o| patients : "1-to-1 profile"
    patients ||--o{ appointments : "books"
    doctors ||--o{ appointments : "receives"
    appointments ||--o| prescriptions : "has at most 1"
    prescriptions ||--|{ prescription_items : "contains"
    medicines ||--o{ prescription_items : "referenced by"
    patients ||--o{ orders : "places"
    prescriptions ||--o{ orders : "optionally fulfills"
    orders ||--|{ order_items : "contains"
    medicines ||--o{ order_items : "ordered in"
    patients ||--o{ lab_bookings : "books"
    lab_tests ||--o{ lab_bookings : "scheduled as"
    doctors ||--o{ lab_bookings : "can order"
    doctors ||--o{ reviews : "receives"
    patients ||--o{ reviews : "writes"
    appointments ||--o| reviews : "verified by"
```
