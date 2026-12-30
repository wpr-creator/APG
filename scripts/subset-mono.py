# Optional offline asset maintenance, using fontTools and Brotli.
from pathlib import Path
from fontTools.subset import main
for path in Path('assets/fonts').glob('ibmplexmono-normal-*.woff2'):
    main([str(path),'--output-file='+str(path).replace('normal-', 'latin-'),
          '--flavor=woff2','--unicodes=U+0000-00FF,U+2000-206F,U+20AC,U+2122',
          '--layout-features=*','--no-hinting'])
