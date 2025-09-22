"use client"
import { Box, VStack, Input, Button, Text, Span, Switch, Heading } from "@chakra-ui/react";
import {
  FormLabel,
} from "@chakra-ui/form-control"
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";

export default function RegisterPage() {
  const [nama, setNama] = useState(null);
  const [alamat, setAlamat] = useState(null);
  const [noTelpon, setNoTelpon] = useState(null);
  const [username, setUsername] = useState(null);
  const [password, setPassword] = useState(null);
  const [isExisting, setIsExisting] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Example: check empty (replace this with your login logic)
    if (!username || !password || !nama || !alamat || !noTelpon) {
      setError("Lengkapi form terlebih dahulu!");
      return;
    }

    try {
      setIsLoading(true)
      await axios.post(`/api/auth/register`, {
        name: nama,
        username,
        whatsapp_number: noTelpon,
        password,
        address: alamat
      })
      alert('Register akun berhasil!')
      router.push('/auth/login')
    } catch (error) {
      // setError(error)
      alert('Register akun gagal')
      console.log(error);
    } finally {
      setIsLoading(false)
    }


  };
  return (
    <Box color={'black'} as="form" onSubmit={handleSubmit} m={'auto'} width={'full'} display="flex" alignItems="center" justifyContent="center" flexDirection={'column'}>
      <Box bg="white" p={8} mb={'3'} rounded="xl" shadow="xl" border={'1px solid gray'} borderColor={'gray'} w="full">
        <Box p={'6'} rounded={'lg'} display={'flex'} justifyContent={'center'} alignContent={'center'}>
          <Heading fontWeight="bold" fontSize="24px" display="flex" gap="2">
            <Text color="blue.400">Zahra</Text> Laundry
          </Heading>
        </Box>
        <VStack spacing={8} width={'full'}>
          {error && <Text color="red.500">{error}</Text>}
          <Box width={'full'}>
            <FormLabel>Nama Lengkap</FormLabel>
            <Input
              type="text"
              placeholder="Masukkan Nama Lengkap"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              w="full"
              border={'1px solid gray'}
              p={'1'}
            />
          </Box>

          
          <Box width={'full'}>
            <FormLabel>Username</FormLabel>
            <Input
              type="text"
              placeholder="Masukkan username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              w="full"
              border={'1px solid gray'}
              p={'1'}
            />
          </Box>

          <Box width={'full'}>
            <FormLabel>Alamat</FormLabel>
            <Input
              type="text"
              placeholder="Masukkan alamat"
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              w="full"
              border={'1px solid gray'}
              p={'1'}
            />
          </Box>

          <Box width={'full'}>
            <FormLabel>No Telepon</FormLabel>
            <Input
              type="text"
              placeholder="Masukkan No Telepon"
              value={noTelpon}
              onChange={(e) => setNoTelpon(e.target.value)}
              w="full"
              border={'1px solid gray'}
              p={'1'}
            />
          </Box>


          <Box width={'full'}>
            <FormLabel>Password</FormLabel>
            <Input
              type="password"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              w="full"
              border={'1px solid gray'}
              p={'1'}
            />
          </Box>

          

        </VStack>
      </Box>
      <Box width={'full'} mb={'3'}>
        <Text>Sudah memiliki akun ? <Span color={'blue.400'}><Link href={'/auth/login-client'}>Login</Link></Span></Text>
      </Box>
      <Button loading={isLoading} backgroundColor={'blue.400'} color={'white'} onClick={handleSubmit} w="full" rounded={'lg'}>
        Register
      </Button>
    </Box>
  )
}