// Quick test to check if RAG documents exist
const { createClient } = require('@supabase/supabase-js');

const url = 'https://ijbfdagzizjwxrpbpdee.supabase.co';
const key = 'sb_publishable_ElFDqLAXKF-27grJWLHy2w_0SXpwI3e';

const supabase = createClient(url, key);

async function checkDocuments() {
  try {
    console.log('Checking for documents in Supabase...');
    
    const { data, error } = await supabase
      .from('mortgage_documents')
      .select('id, title, source')
      .limit(10);
    
    if (error) {
      console.error('Query error:', error);
      return;
    }
    
    console.log('Documents found:', data?.length || 0);
    if (data && data.length > 0) {
      data.forEach(doc => {
        console.log(`  - [${doc.id}] ${doc.title} (${doc.source})`);
      });
    } else {
      console.log('No documents found in database');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

checkDocuments();
