import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const root = process.cwd()
const read = path => readFileSync(join(root, path), 'utf8')
const pkg = JSON.parse(read('package.json'))
const lock = JSON.parse(read('package-lock.json'))
const failures = []
const require = createRequire(import.meta.url)
let plist
try { plist = require('plist') } catch (error) { failures.push('The pinned plist runtime cannot be loaded by Node: ' + String(error)) }
if (typeof plist?.parse !== 'function' || typeof plist?.build !== 'function') failures.push('The pinned plist runtime must expose parse() and build() to Capacitor tooling')
const major = Number(process.versions.node.split('.')[0])
if (major !== 22) failures.push('Node.js major version must be 22')
if (pkg.engines?.node !== '>=22.12.0 <23') failures.push('package.json must require Node >=22.12.0 <23')
const [nodeMajor, nodeMinor] = process.versions.node.split('.').map(Number)
if (nodeMajor !== 22 || nodeMinor < 12) failures.push('Node.js must be 22.12 or newer within major 22 (require(esm) is used for patched plist)')
for (const section of ['dependencies', 'devDependencies']) {
  for (const name of Object.keys(pkg[section] ?? {}).filter(name => name.startsWith('@capacitor/'))) {
    const declared = pkg[section][name]
    const locked = lock.packages?.['node_modules/' + name]?.version
    if (!locked || declared !== locked) failures.push(name + ' is not pinned to its exact lockfile version')
  }
}
const ci = read('.github/workflows/ci.yml')
const android = read('.github/workflows/android-apk.yml')
const wrapper = read('android/gradle/wrapper/gradle-wrapper.properties')
const gradle = read('android/build.gradle')
if (!ci.includes('node-version: 22')) failures.push('CI must use Node 22')
if (!android.includes("java-version: '21'")) failures.push('Android CI must use Java 21')
if (!wrapper.includes('gradle-8.11.1-all.zip')) failures.push('Gradle wrapper must stay at 8.11.1')
if (!gradle.includes('com.android.tools.build:gradle:8.7.2')) failures.push('Android Gradle Plugin must stay at 8.7.2')
if (failures.length) {
  for (const failure of failures) console.error('ENVIRONMENT ERROR: ' + failure)
  process.exitCode = 1
} else {
  console.log('Pinned toolchain verified: Node 22, Java 21, Gradle 8.11.1, AGP 8.7.2, exact Capacitor versions and compatible plist runtime.')
}
