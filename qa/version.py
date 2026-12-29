"""One release number for the build, browser tests and portable package."""
from pathlib import Path
import json

version = json.loads((Path(__file__).resolve().parents[1]/'package.json').read_text(encoding='utf8'))['version']
game_file = f'十堰一中·四季漫游 {version}.html'
