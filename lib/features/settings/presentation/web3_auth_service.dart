import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:reown_appkit/reown_appkit.dart';
import 'package:web3dart/crypto.dart';
import 'package:web3dart/web3dart.dart';

class Web3AuthService {
  late ReownAppKitModal _appKitModal;
  bool _isInitialized = false;

  // Dapatkan Project ID gratis di https://cloud.reown.com
  static const String projectId = 'YOUR_REOWN_PROJECT_ID';

  /// Inisialisasi Reown AppKit Modal
  Future<void> initialize(BuildContext context) async {
    if (_isInitialized) return;

    _appKitModal = ReownAppKitModal(
      context: context,
      projectId: projectId,
      metadata: const PairingMetadata(
        name: 'Flutter Web3 Auth App',
        description: 'Aplikasi Flutter dengan Login MetaMask/Web3',
        url: 'https://yourapp.com',
        icons: ['https://yourapp.com/icon.png'],
        redirect: Redirect(
          native: 'yourapp://', // Deep link scheme aplikasi Anda
          universal: 'https://yourapp.com/app',
        ),
      ),
    );

    await _appKitModal.init();
    _isInitialized = true;
  }

  ReownAppKitModal get appKitModal => _appKitModal;

  /// 1. Buka Modal untuk Menghubungkan Wallet (MetaMask)
  Future<void> connectWallet(BuildContext context) async {
    if (!_isInitialized) await initialize(context);
    await _appKitModal.openModalView();
  }

  /// 2. Proses Sign-In with Ethereum (SIWE)
  Future<Map<String, dynamic>?> signInWithEthereum() async {
    if (!_appKitModal.isConnected) {
      throw Exception('Wallet belum terhubung! Silakan hubungkan wallet terlebih dahulu.');
    }

    final session = _appKitModal.session;
    final String? address = session?.address;

    if (address == null) {
      throw Exception('Alamat wallet tidak ditemukan.');
    }

    // Buat pesan nonce standar SIWE
    final String nonce = DateTime.now().millisecondsSinceEpoch.toString();
    final String message = 'Sign in to Flutter App.\nNonce: $nonce';

    try {
      // Kirim request personal_sign ke MetaMask Mobile
      final String signature = await _appKitModal.request(
        topic: session!.topic!,
        chainId: 'eip155:1', // Ethereum Mainnet (atau eip155:11155111 untuk Sepolia)
        request: SessionRequestParams(
          method: 'personal_sign',
          params: [
            hexify(utf8.encode(message)), // Encode pesan ke Hex
            address,
          ],
        ),
      );

      // Verifikasi signature secara lokal menggunakan web3dart
      final bool isValid = verifySignature(
        message: message,
        signatureHex: signature,
        expectedAddress: address,
      );

      if (isValid) {
        return {
          'success': true,
          'address': address,
          'signature': signature,
          'message': message,
        };
      } else {
        throw Exception('Verifikasi Gagal: Address tidak cocok.');
      }
    } catch (e) {
      debugPrint('Error saat melakukan sign: $e');
      rethrow;
    }
  }

  /// 3. Verifikasi Signature Menggunakan web3dart (Kriptografi Secp256k1)
  bool verifySignature({
    required String message,
    required String signatureHex,
    required String expectedAddress,
  }) {
    try {
      // Prepend prefix Ethereum Signed Message standar
      final String prefixedMessage =
          '\x19Ethereum Signed Message:\n${message.length}$message';
      final Uint8List messageHash = keccak256(utf8.encode(prefixedMessage));

      // Parse signature Hex ke bytes
      Uint8List signatureBytes = hexToBytes(signatureHex);

      // Normalisasi nilai 'v' (MetaMask mengembalikan 27/28)
      int v = signatureBytes[64];
      if (v >= 27) {
        v -= 27;
      }

      final MsgSignature msgSignature = MsgSignature(
        bytesToUnsignedInt(signatureBytes.sublist(0, 32)),
        bytesToUnsignedInt(signatureBytes.sublist(32, 64)),
        v,
      );

      // Ekstrak Public Key dari Signature & Hash
      final Uint8List publicKeyBytes = ecRecover(messageHash, msgSignature);
      final EthereumAddress recoveredAddress =
          EthereumAddress.fromPublicKey(publicKeyBytes);

      // Bandingkan address hasil recover dengan address terhubung
      return recoveredAddress.hex.toLowerCase() == expectedAddress.toLowerCase();
    } catch (e) {
      debugPrint('Error verifikasi: $e');
      return false;
    }
  }

  /// 4. Disconnect Wallet
  Future<void> disconnect() async {
    if (_isInitialized && _appKitModal.isConnected) {
      await _appKitModal.disconnect();
    }
  }
}