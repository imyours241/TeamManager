import auth from '@react-native-firebase/auth';
import {
  getAuth,
  signInWithCredential,
  onAuthStateChanged as modularOnAuthStateChanged,
  signOut as modularSignOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { FIREBASE_WEB_CLIENT_ID } from '@env';
import { AuthUser } from '../../types/auth';
// GoogleAuthProvider를 named import로 가져옴 (v23 modular API)
import { GoogleAuthProvider } from '@react-native-firebase/auth';

// Google Sign-In 초기화 (앱 시작 시 1회 호출)
console.log('[Auth] FIREBASE_WEB_CLIENT_ID:', FIREBASE_WEB_CLIENT_ID ? 'loaded' : 'MISSING!');

try {
  GoogleSignin.configure({
    webClientId: FIREBASE_WEB_CLIENT_ID,
    offlineAccess: false,
  });
  console.log('[Auth] GoogleSignin.configure() 완료');
} catch (configErr) {
  console.error('[Auth] GoogleSignin.configure() 실패:', configErr);
}

function mapUser(fbUser: any): AuthUser {
  return {
    uid: fbUser.uid,
    email: fbUser.email,
    displayName: fbUser.displayName,
    photoURL: fbUser.photoURL,
  };
}

export async function signInWithGoogle(): Promise<AuthUser> {
  console.log('[Auth] signInWithGoogle 시작');

  // Step 1: hasPlayServices
  try {
    console.log('[Auth] Step 1: hasPlayServices 호출...');
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    console.log('[Auth] Step 1: Play Services OK');
  } catch (err: any) {
    console.error('[Auth] Step 1 실패:', err?.message);
    throw new Error('Google Play Services를 사용할 수 없습니다: ' + (err?.message || ''));
  }

  // Step 2: Google signIn
  let signInResult;
  try {
    console.log('[Auth] Step 2: signIn 호출...');
    signInResult = await GoogleSignin.signIn();
    console.log('[Auth] Step 2: signIn 결과 type:', signInResult?.type);
  } catch (err: any) {
    console.error('[Auth] Step 2 실패:', err?.message, err?.code);
    throw err;
  }

  // Step 3: idToken 추출
  const idToken = signInResult?.data?.idToken;
  console.log('[Auth] Step 3: idToken:', idToken ? 'exists' : 'MISSING');
  if (!idToken) {
    console.error('[Auth] signInResult full:', JSON.stringify(signInResult));
    throw new Error('Google Sign-In failed: no ID token');
  }

  // Step 4: Firebase credential (modular API 사용)
  try {
    console.log('[Auth] Step 4: GoogleAuthProvider.credential 호출...');
    const googleCredential = GoogleAuthProvider.credential(idToken);
    console.log('[Auth] Step 4: credential 생성 완료:', JSON.stringify(googleCredential));

    console.log('[Auth] Step 4: signInWithCredential 호출 (modular)...');
    const firebaseAuth = getAuth();
    const userCredential = await signInWithCredential(firebaseAuth, googleCredential);
    console.log('[Auth] Step 4: Firebase 로그인 성공, uid:', userCredential.user.uid);
    return mapUser(userCredential.user);
  } catch (err: any) {
    console.error('[Auth] Step 4 실패:', err?.message, err?.code);
    throw err;
  }
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<AuthUser> {
  const firebaseAuth = getAuth();
  const userCredential = await signInWithEmailAndPassword(firebaseAuth, email, password);
  return mapUser(userCredential.user);
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string,
): Promise<AuthUser> {
  const firebaseAuth = getAuth();
  const userCredential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
  await userCredential.user.updateProfile({ displayName });
  return mapUser(userCredential.user);
}

export async function signOut(): Promise<void> {
  const firebaseAuth = getAuth();
  await modularSignOut(firebaseAuth);
  try {
    await GoogleSignin.signOut();
  } catch {
    // Google sign-out might fail if not signed in with Google
  }
}

export function onAuthStateChanged(
  callback: (user: AuthUser | null) => void,
): () => void {
  const firebaseAuth = getAuth();
  return modularOnAuthStateChanged(firebaseAuth, (fbUser) => {
    callback(fbUser ? mapUser(fbUser) : null);
  });
}

export function getCurrentUser(): AuthUser | null {
  const firebaseAuth = getAuth();
  const fbUser = firebaseAuth.currentUser;
  return fbUser ? mapUser(fbUser) : null;
}
