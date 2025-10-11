"use client"
import { Box, Container, Flex, Heading, VStack, Input, Button, Text, Span } from "@chakra-ui/react";
import {
  FormControl,
  FormLabel,
  FormErrorMessage,
  FormHelperText,
  FormErrorIcon,
} from "@chakra-ui/form-control"
import { useState } from "react";
import { signIn } from 'next-auth/react'
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Example: check empty (replace this with your login logic)
    if (!username || !password) {
      setError("Please enter both email and password");
      return;
    }

    setIsLoading(true)

    const res = await signIn('credentials', {
      redirect: false,
      email: username,
      password
    })
    setIsLoading(false)
    if (res.error) {
      setError("Invalid username or password")
    } else {
      router.push('/client')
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
      {/* <Box width={'full'} mb={'3'}>
        <Text>Belum memiliki akun ? <Span color={'blue.400'}><Link href={'/auth/register'}>Daftar</Link></Span></Text>
      </Box> */}
      <Button loading={isLoading} backgroundColor={'blue.400'} color={'white'} onClick={handleSubmit} w="full" rounded={'lg'}>
        Login
      </Button>
    </Box>
  )
}