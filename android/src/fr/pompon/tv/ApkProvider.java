package fr.pompon.tv;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import java.io.File;
import java.io.FileNotFoundException;

/* Donne à l'installeur d'Android l'APK de mise à jour téléchargé par MainActivity (cache/maj/ardoise.apk).
   Non exporté : l'installeur ne le lit que grâce à la permission accordée par l'intent. */
public class ApkProvider extends ContentProvider {
  static final String AUTH = "fr.pompon.tv.maj", NOM = "ardoise.apk", TYPE = "application/vnd.android.package-archive";

  static File dossier(Context c) { File d = new File(c.getCacheDir(), "maj"); d.mkdirs(); return d; }
  private File fichier() { return new File(dossier(getContext()), NOM); }

  @Override public boolean onCreate() { return true; }
  @Override public String getType(Uri u) { return TYPE; }
  @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
    return ParcelFileDescriptor.open(fichier(), ParcelFileDescriptor.MODE_READ_ONLY);
  }
  @Override public Cursor query(Uri u, String[] proj, String sel, String[] args, String tri) {
    MatrixCursor c = new MatrixCursor(new String[] { "_display_name", "_size" });
    c.addRow(new Object[] { NOM, fichier().length() });
    return c;
  }
  @Override public Uri insert(Uri u, ContentValues v) { return null; }
  @Override public int delete(Uri u, String s, String[] a) { return 0; }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
