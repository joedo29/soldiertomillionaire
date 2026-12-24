-- Money put into an account is its own kind of entry: neither income nor spending.
alter table public.transactions drop constraint transactions_type_check;
alter table public.transactions add constraint transactions_type_check check (type in ('income', 'expense', 'investment'));
