import { createJob } from '@backend/crud';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Project } from 'src/Types.ts';

const upload = async (
  supabase: SupabaseClient,
  name: string,
  file: File
) => {
  const { data, error } = await supabase.storage
    .from('jobs')
    .upload(name, file);

  if (error) throw error;
  return data;
};

export const exportProject = (
  supabase: SupabaseClient,
  project: Project
): Promise<boolean> => new Promise((resolve) => {
  createJob(supabase, project.name, 'EXPORT')
    .then(({ data }) => runJob(supabase, data.id, { projectId: project.id }))
    .then((success) => resolve(success))
});

export const importProject = (
  supabase: SupabaseClient,
  file: File
): Promise<boolean> => new Promise((resolve) => {
  createJob(supabase, 'Import Project', 'IMPORT')
    .then(async ({ data }) => {
      await upload(supabase, data.id, file);
      return await runJob(supabase, data.id);
    })
    .then(resolve)
});

// Puts the job on the Supabase job queue; the process-job Edge Function in
// recogito-server runs it. enqueue_job() checks the caller is an org admin and
// the job's creator.
export const runJob = (
  supabase: SupabaseClient,
  jobId: string,
  params?: { [key: string]: string }
): Promise<boolean> =>
  supabase
    .rpc('enqueue_job', { _job_id: jobId, _params: params || {} })
    .then(({ error, data }) => {
      if (error) {
        console.log(error);
        return false;
      }
      return Boolean(data);
    });