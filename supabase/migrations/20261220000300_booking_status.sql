begin;

alter table public.k2_enquiries
  drop constraint k2_enquiries_status_check,
  add constraint k2_enquiries_status_check
    check (status in ('New','Contacted','Confirmed','Cancelled','Closed'));

commit;
