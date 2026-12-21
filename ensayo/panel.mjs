import {chromium} from 'playwright';const b=await chromium.launch();console.log('R navegador ok');await b.close();
