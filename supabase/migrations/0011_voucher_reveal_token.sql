-- Secret token for the recipient's surprise link (/surprise/<token>), much harder to guess than the voucher code.
alter table public.vouchers add column reveal_token text not null unique default encode(extensions.gen_random_bytes(12), 'hex');
