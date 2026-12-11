-- Pin the search path of the security-definer rate-limit function so a
-- schema-shadowing object can never change what it resolves.
alter function craft_hit(text, int) set search_path = public;
