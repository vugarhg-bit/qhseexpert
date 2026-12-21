-- Trigger and event-trigger functions are not intended to be callable through PostgREST RPC.
-- Their triggers continue to execute them; only direct role invocation is removed.
revoke execute on function public.handle_new_user() from public;
revoke execute on function public.queue_reports_on_completion() from public;
revoke execute on function public.rls_auto_enable() from public;
revoke execute on function public.start_trial() from public;
