CREATE TABLE public.mawaeedi_records (
 user_id uuid NOT NULL,
 id text NOT NULL,
 kind text NOT NULL CHECK (kind IN ('appointment','note','settings')),
 body jsonb NOT NULL,
 updated_at timestamptz NOT NULL,
 deleted boolean NOT NULL DEFAULT false,
 PRIMARY KEY (user_id,id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mawaeedi_records TO authenticated;
GRANT ALL ON public.mawaeedi_records TO service_role;
ALTER TABLE public.mawaeedi_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own records only" ON public.mawaeedi_records FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE FUNCTION public.sync_mawaeedi_records(records jsonb) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF jsonb_typeof(records) <> 'array' OR jsonb_array_length(records) > 500 THEN RAISE EXCEPTION 'Invalid batch'; END IF;
 INSERT INTO public.mawaeedi_records(user_id,id,kind,body,updated_at,deleted)
 SELECT auth.uid(), x.id,x.kind,x.body,x.updated_at,coalesce(x.deleted,false)
 FROM jsonb_to_recordset(records) AS x(id text, kind text, body jsonb, updated_at timestamptz, deleted boolean)
 ON CONFLICT(user_id,id) DO UPDATE SET kind=EXCLUDED.kind,body=EXCLUDED.body,updated_at=EXCLUDED.updated_at,deleted=EXCLUDED.deleted
 WHERE public.mawaeedi_records.updated_at < EXCLUDED.updated_at;
END; $$;
REVOKE ALL ON FUNCTION public.sync_mawaeedi_records(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sync_mawaeedi_records(jsonb) TO authenticated;
