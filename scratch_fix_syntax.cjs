const fs = require('fs');
let code = fs.readFileSync('src/ManagementTools.jsx', 'utf8');

const badClosing = `                  ))}
                </div>
              )}
            </div>
          )}
            </div>
          )}`;

const goodClosing = `                  ))}
                </div>
              )}
            </div>
          )}`;

if (code.includes(badClosing)) {
  code = code.replace(badClosing, goodClosing);
  fs.writeFileSync('src/ManagementTools.jsx', code);
  console.log('Fixed syntax error!');
} else {
  console.log('Could not find exact bad string. Let us investigate further.');
}
