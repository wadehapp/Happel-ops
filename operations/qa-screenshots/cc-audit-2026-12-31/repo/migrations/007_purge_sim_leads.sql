DELETE FROM leads
WHERE business_name LIKE '[SIM]%'
   OR lead_id LIKE 'SIM-%';
